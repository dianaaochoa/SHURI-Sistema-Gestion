<?php

namespace App\Http\Controllers\Api\Workshop;

use App\Http\Controllers\Controller;
use App\Models\OrderFile;
use App\Models\OrderLog;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Fotos de la orden (C5.1 recepción, C4 detalle, T3 banco del técnico, J2.3 jefe).
 *  - intake: fotos del equipo al recibirlo (caja). Máximo 6.
 *  - evidence: fotos del técnico, con su etapa (diagnóstico, reparación, salida…).
 *  - warranty: fotos de la revisión de garantía.
 * La imagen se guarda en la base (Render borra su disco en cada reinicio) y se ve con un
 * enlace firmado, porque la etiqueta <img> no puede mandar el token de la sesión.
 */
class OrderFileController extends Controller
{
    private const MAX_INTAKE = 6;

    private const MAX_PER_STAGE = 12;

    private const STAGE_LABEL = [
        'diagnosis' => 'diagnóstico', 'repair' => 'reparación', 'additional_damage' => 'daño adicional',
        'exit' => 'salida', 'not_repaired' => 'sin reparación', 'return' => 'devolución', 'warranty' => 'revisión de garantía',
    ];

    public function __construct(private readonly AuditService $audit) {}

    /** POST /service-orders/{folio}/photos (multipart: photos[], type, stage) */
    public function store(Request $request, string $folio): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(['intake', 'evidence', 'warranty'])],
            'stage' => ['nullable', 'required_if:type,evidence', Rule::in(OrderFile::STAGES)],
            'photos' => ['required', 'array', 'min:1', 'max:'.self::MAX_PER_STAGE],
            'photos.*' => ['required', 'image', 'mimes:jpeg,jpg,png,webp', 'max:5120'],
        ], [], ['photos' => 'fotos', 'photos.*' => 'foto', 'stage' => 'etapa']);

        $user = $request->user();
        $order = $this->orderFor($user, $folio);
        $stage = $data['type'] === 'intake' ? null : ($data['stage'] ?? ($data['type'] === 'warranty' ? 'warranty' : null));

        // Límite por orden: 6 de recepción; 12 por etapa del técnico
        $existing = OrderFile::where('service_order_id', $order->id)->where('type', $data['type'])
            ->when($stage, fn ($q) => $q->where('stage', $stage))->count();
        $max = $data['type'] === 'intake' ? self::MAX_INTAKE : self::MAX_PER_STAGE;
        if ($existing + count($data['photos']) > $max) {
            throw ValidationException::withMessages(['photos' => "Esta orden admite hasta {$max} fotos ".($data['type'] === 'intake' ? 'de recepción' : 'por etapa')." (ya tiene {$existing})."]);
        }

        $warrantyId = $data['type'] === 'warranty' ? $order->warranties()->latest('id')->value('id') : null;

        $files = DB::transaction(function () use ($data, $order, $user, $stage, $warrantyId) {
            $files = collect($data['photos'])->map(fn (UploadedFile $photo) => OrderFile::create([
                'service_order_id' => $order->id,
                'warranty_id' => $warrantyId,
                'user_id' => $user->id,
                'type' => $data['type'],
                'stage' => $stage,
                'path' => 'database',
                'original_name' => mb_substr($photo->getClientOriginalName() ?: 'foto.jpg', 0, 150),
                'mime_type' => $photo->getMimeType(),
                'size_bytes' => $photo->getSize(),
                'content' => $photo->get(),
            ]));

            $count = $files->count();
            $what = $data['type'] === 'intake' ? 'de recepción' : 'de '.(self::STAGE_LABEL[$stage] ?? 'evidencia');
            OrderLog::create([
                'service_order_id' => $order->id,
                'user_id' => $user->id,
                'type' => 'intake',
                'description' => ($count === 1 ? "1 foto {$what}" : "{$count} fotos {$what}")." agregada".($count === 1 ? '' : 's')." por {$user->name}",
                'visible_to_customer' => false,
            ]);

            return $files;
        });

        $this->audit->log('orders', 'photos_added', "{$files->count()} foto(s) {$data['type']} en {$order->folio}", $user->id, 'service_orders', $order->id);

        $fresh = OrderFile::with('user:id,name')->select(OrderFile::LIST_COLUMNS)->whereIn('id', $files->pluck('id'))->get();

        return response()->json([
            'message' => $files->count() === 1 ? 'Foto guardada.' : "{$files->count()} fotos guardadas.",
            'data' => $fresh->map(fn (OrderFile $f) => self::present($f))->values(),
        ], 201);
    }

    /** DELETE /order-photos/{photo} — la quita quien la subió o el jefe/administración */
    public function destroy(Request $request, int $photo): JsonResponse
    {
        $user = $request->user();
        $file = OrderFile::select(OrderFile::LIST_COLUMNS)->with('serviceOrder:id,folio,technician_id')->findOrFail($photo);

        if ($file->user_id !== $user->id && ! $user->hasPermission('orders.assign')) {
            throw new AuthorizationException('Solo quien subió la foto o el jefe de técnicos puede quitarla.');
        }

        DB::transaction(function () use ($file, $user) {
            OrderLog::create([
                'service_order_id' => $file->service_order_id,
                'user_id' => $user->id,
                'type' => 'intake',
                'description' => 'Foto '.($file->type === 'intake' ? 'de recepción' : 'de '.(self::STAGE_LABEL[$file->stage] ?? 'evidencia'))." quitada por {$user->name}",
                'visible_to_customer' => false,
            ]);
            $file->delete();
        });

        $this->audit->log('orders', 'photo_removed', "Foto {$file->id} de {$file->serviceOrder?->folio}", $user->id, 'order_files', $file->id);

        return response()->json(['message' => 'Foto quitada.']);
    }

    /** GET /order-photos/{photo}/content — enlace firmado (sin token) */
    public function content(int $photo): Response
    {
        $file = OrderFile::select(['id', 'mime_type', 'content'])->findOrFail($photo);

        return response($file->content ?? '', 200, [
            'Content-Type' => $file->mime_type ?: 'image/jpeg',
            // La foto no cambia: el navegador la guarda y no la vuelve a pedir
            'Cache-Control' => 'private, max-age=86400, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /** @return array<string, mixed> */
    public static function present(OrderFile $file): array
    {
        return [
            'id' => $file->id,
            'type' => $file->type,
            'stage' => $file->stage,
            'name' => $file->original_name,
            'url' => self::signedUrl($file->id),
            'user' => $file->user?->name,
            'created_at' => $file->created_at?->toIso8601String(),
        ];
    }

    /** Enlace firmado para ver una foto (lo usan el personal y, en el chat, el cliente). */
    public static function signedUrl(int $photoId): string
    {
        return URL::temporarySignedRoute('order-photos.content', self::linkExpiry(), ['photo' => $photoId]);
    }

    /**
     * El enlace vence al final del siguiente bloque de 6 horas: así es el mismo en cada
     * consulta del bloque (el navegador reutiliza la imagen) y siempre dura al menos 6 horas.
     */
    private static function linkExpiry(): Carbon
    {
        $now = now();

        return $now->copy()->startOfDay()->addHours((intdiv($now->hour, 6) + 2) * 6);
    }

    /** La orden, si quien sube puede tocarla: el técnico solo las suyas. */
    private function orderFor(User $user, string $folio): ServiceOrder
    {
        $order = ServiceOrder::where('folio', $folio)->first();
        if (! $order) {
            throw ValidationException::withMessages(['folio' => "No existe la orden {$folio}."])->status(404);
        }

        $counter = $user->hasPermission('orders.receive') || $user->hasPermission('orders.assign') || $user->hasPermission('orders.quote');
        if (! $counter && $order->technician_id !== $user->id) {
            throw new AuthorizationException('Solo puedes agregar fotos a tus órdenes asignadas.');
        }

        return $order;
    }
}
