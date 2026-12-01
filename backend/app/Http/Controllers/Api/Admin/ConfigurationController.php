<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\CashRegister;
use App\Models\LaborLevel;
use App\Models\MessageTemplate;
use App\Models\QuickReply;
use App\Services\AuditService;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Configuración del negocio (AD9) y reglas del taller (J9).
 *  - Cualquiera del personal lee la configuración (las pantallas la usan: ticket, reglas, horarios).
 *  - settings.edit (admin) cambia todo; el jefe (orders.quote) solo el grupo `workshop` y el tabulador.
 * Cada cambio queda en la bitácora con el valor anterior y el nuevo.
 */
class ConfigurationController extends Controller
{
    /** Grupos que puede editar quien no tiene settings.edit pero sí orders.quote (jefe de técnicos). */
    private const WORKSHOP_GROUPS = ['workshop'];

    public function __construct(
        private readonly SettingsService $settings,
        private readonly AuditService $audit,
    ) {}

    /** GET /settings */
    public function show(): JsonResponse
    {
        return response()->json([
            'data' => $this->settings->all(),
            'labor_levels' => LaborLevel::where('is_active', true)->orderBy('sort_order')
                ->get(['id', 'name', 'typical_time', 'examples', 'price', 'is_inspection', 'sort_order']),
            'cash_registers' => CashRegister::orderBy('id')->get(['id', 'name', 'location', 'default_opening_amount', 'shifts', 'terminal', 'is_active']),
            'message_templates' => MessageTemplate::orderBy('id')->get(['code', 'name', 'sent_when', 'via_portal', 'via_email', 'is_active', 'email_subject', 'body']),
            'quick_replies' => QuickReply::where('is_active', true)->orderBy('sort_order')->get(['id', 'title', 'body']),
        ]);
    }

    /** PUT /settings — { "values": { "quote_valid_days": 10, … } } */
    public function update(Request $request): JsonResponse
    {
        $values = $request->validate(['values' => ['required', 'array', 'min:1']], [], ['values' => 'valores'])['values'];
        $all = $this->settings->all();
        $user = $request->user();
        $admin = $user->hasPermission('settings.edit');

        $errors = [];
        foreach ($values as $key => $value) {
            $setting = $all[$key] ?? null;

            if (! $setting) {
                $errors["values.{$key}"] = "No existe la configuración «{$key}».";
            } elseif (! $admin && ! in_array($setting['group'], self::WORKSHOP_GROUPS, true)) {
                $errors["values.{$key}"] = 'Solo el administrador puede cambiar esta configuración.';
            } elseif (! $this->valid($setting['type'], $value)) {
                $errors["values.{$key}"] = "El valor de «{$key}» no es válido.";
            }
        }
        if ($errors) {
            throw ValidationException::withMessages($errors);
        }

        $changes = $this->settings->save($values, $user->id);

        foreach ($changes as $key => [$before, $after]) {
            $this->audit->log('settings', 'setting_updated', "Cambió {$key}", $user->id, 'settings', null,
                [$key => $before], [$key => $after]);
        }

        return response()->json([
            'message' => $changes ? 'Configuración guardada.' : 'No había cambios.',
            'changed' => array_keys($changes),
            'data' => $this->settings->all(),
        ]);
    }

    /** PUT /labor-levels — J9 tabulador: los que no vengan se desactivan; la revisión actualiza inspection_fee */
    public function laborLevels(Request $request): JsonResponse
    {
        $data = $request->validate([
            'levels' => ['required', 'array', 'min:1', 'max:20'],
            'levels.*.id' => ['nullable', 'integer'],
            'levels.*.name' => ['required', 'string', 'max:60'],
            'levels.*.typical_time' => ['nullable', 'string', 'max:40'],
            'levels.*.examples' => ['nullable', 'string', 'max:255'],
            'levels.*.price' => ['required', 'numeric', 'min:0', 'max:99999.99'],
            'levels.*.is_inspection' => ['nullable', 'boolean'],
        ], [], ['levels' => 'tabulador', 'levels.*.name' => 'nombre del nivel', 'levels.*.price' => 'precio']);

        $user = $request->user();

        DB::transaction(function () use ($data, $user) {
            $kept = [];
            foreach (array_values($data['levels']) as $i => $row) {
                $level = ! empty($row['id']) ? LaborLevel::find($row['id']) : null;
                $attributes = [
                    'name' => $row['name'],
                    'typical_time' => $row['typical_time'] ?? null,
                    'examples' => $row['examples'] ?? null,
                    'price' => round((float) $row['price'], 2),
                    'is_inspection' => (bool) ($row['is_inspection'] ?? false),
                    'sort_order' => $i + 1,
                    'is_active' => true,
                ];

                $before = $level?->only(['name', 'price']);
                $level ? $level->update($attributes) : $level = LaborLevel::create($attributes);
                $kept[] = $level->id;

                if ($before !== $level->only(['name', 'price'])) {
                    $this->audit->log('settings', 'labor_level_saved', "Tabulador: {$level->name} \${$level->price}", $user->id, 'labor_levels', $level->id, $before, $level->only(['name', 'price']));
                }
                if ($level->is_inspection) {
                    $this->settings->save(['inspection_fee' => $level->price], $user->id);
                }
            }

            LaborLevel::whereNotIn('id', $kept)->where('is_active', true)->update(['is_active' => false]);
        });

        return response()->json([
            'message' => 'Tabulador guardado.',
            'data' => LaborLevel::where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'typical_time', 'examples', 'price', 'is_inspection', 'sort_order']),
        ]);
    }

    /** POST /cash-registers — AD9.2 dar de alta una caja nueva */
    public function storeCashRegister(Request $request): JsonResponse
    {
        $data = $request->validate($this->cashRegisterRules(null, true), [], self::CASH_REGISTER_ATTRIBUTES);

        $cashRegister = CashRegister::create($data + ['is_active' => true]);
        $this->audit->log('settings', 'cash_register_created', "Alta de la caja {$cashRegister->name}", $request->user()->id, 'cash_registers', $cashRegister->id, null, $cashRegister->only(array_keys($data)));

        return response()->json(['message' => 'Caja agregada.', 'data' => $cashRegister->fresh()], 201);
    }

    /** PUT /cash-registers/{cashRegister} — AD9.2 editar, activar o desactivar una caja */
    public function cashRegister(Request $request, CashRegister $cashRegister): JsonResponse
    {
        $data = $request->validate($this->cashRegisterRules($cashRegister->id, false), [], self::CASH_REGISTER_ATTRIBUTES);

        // Una caja con turno abierto no se desactiva: primero la cajera hace su corte
        if (($data['is_active'] ?? true) === false && $cashRegister->is_active) {
            $open = $cashRegister->cashShifts()->with('user:id,name')->where('status', 'open')->first();
            if ($open) {
                throw ValidationException::withMessages([
                    'is_active' => "La {$cashRegister->name} tiene un turno abierto por {$open->user->name}. Debe hacer su corte antes de desactivarla.",
                ]);
            }
        }

        $before = $cashRegister->only(array_keys($data));
        $cashRegister->update($data);
        $this->audit->log('settings', 'cash_register_saved', "Caja {$cashRegister->name}", $request->user()->id, 'cash_registers', $cashRegister->id, $before, $cashRegister->only(array_keys($data)));

        return response()->json(['message' => 'Caja guardada.', 'data' => $cashRegister->fresh()]);
    }

    private const CASH_REGISTER_ATTRIBUTES = [
        'name' => 'nombre', 'location' => 'ubicación', 'default_opening_amount' => 'fondo inicial',
        'shifts' => 'turnos', 'terminal' => 'terminal',
    ];

    /** Reglas de una caja; los límites son los de la tabla cash_registers. */
    private function cashRegisterRules(?int $ignoreId, bool $creating): array
    {
        $required = $creating ? 'required' : 'sometimes';

        return [
            'name' => [$required, 'string', 'max:40', Rule::unique('cash_registers', 'name')->ignore($ignoreId)],
            'location' => ['nullable', 'string', 'max:80'],
            'default_opening_amount' => [$required, 'numeric', 'min:0', 'max:999999.99'],
            'shifts' => ['nullable', 'string', 'max:60'],
            'terminal' => ['nullable', 'string', 'max:60'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /** PUT /message-templates/{code} — AD9.6 mensajes automáticos */
    public function messageTemplate(Request $request, string $code): JsonResponse
    {
        $template = MessageTemplate::where('code', $code)->first();
        if (! $template) {
            return response()->json(['message' => "No existe el mensaje {$code}.", 'code' => 'NOT_FOUND'], 404);
        }

        $data = $request->validate([
            'via_portal' => ['sometimes', 'boolean'],
            'via_email' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'email_subject' => ['nullable', 'string', 'max:150'],
            'body' => ['sometimes', 'string', 'min:5', 'max:1000'],
        ], [], ['body' => 'texto del mensaje']);

        $before = $template->only(array_keys($data));
        $template->forceFill($data + ['updated_by' => $request->user()->id])->save();
        $this->audit->log('settings', 'message_template_saved', "Mensaje automático «{$template->name}»", $request->user()->id, 'message_templates', $template->id, $before, $template->only(array_keys($data)));

        return response()->json(['message' => 'Mensaje guardado.', 'data' => $template->only(['code', 'name', 'sent_when', 'via_portal', 'via_email', 'is_active', 'email_subject', 'body'])]);
    }

    /** PUT /quick-replies — J11.2 respuestas rápidas (la lista completa, en orden) */
    public function quickReplies(Request $request): JsonResponse
    {
        $data = $request->validate([
            'replies' => ['present', 'array', 'max:20'],
            'replies.*.id' => ['nullable', 'integer'],
            'replies.*.title' => ['required', 'string', 'max:60'],
            'replies.*.body' => ['required', 'string', 'max:500'],
        ], [], ['replies.*.title' => 'título', 'replies.*.body' => 'texto']);

        DB::transaction(function () use ($data) {
            $kept = [];
            foreach (array_values($data['replies']) as $i => $row) {
                $reply = ! empty($row['id']) ? QuickReply::find($row['id']) : null;
                $attributes = ['title' => $row['title'], 'body' => $row['body'], 'sort_order' => $i + 1, 'is_active' => true];
                $reply ? $reply->update($attributes) : $reply = QuickReply::create($attributes);
                $kept[] = $reply->id;
            }
            QuickReply::whereNotIn('id', $kept)->update(['is_active' => false]);
        });

        $this->audit->log('settings', 'quick_replies_saved', 'Respuestas rápidas del chat', $request->user()->id, 'quick_replies');

        return response()->json([
            'message' => 'Respuestas rápidas guardadas.',
            'data' => QuickReply::where('is_active', true)->orderBy('sort_order')->get(['id', 'title', 'body']),
        ]);
    }

    private function valid(string $type, mixed $value): bool
    {
        return match ($type) {
            'integer' => filter_var($value, FILTER_VALIDATE_INT) !== false && (int) $value >= 0,
            'decimal' => is_numeric($value) && (float) $value >= 0,
            'boolean' => is_bool($value) || in_array($value, [0, 1, '0', '1'], true),
            'json' => is_array($value),
            default => is_scalar($value) && mb_strlen((string) $value) <= 5000,
        };
    }
}
