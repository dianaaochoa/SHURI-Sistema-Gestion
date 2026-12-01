<?php

namespace App\Http\Controllers\Api\Pos;

use App\Http\Controllers\Controller;
use App\Http\Resources\SaleResource;
use App\Models\CreditNote;
use App\Models\Sale;
use App\Services\Pos\ReturnService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * C3 · Cancelar una venta, devolver piezas y consultar notas de crédito (RF-03).
 */
class SaleReturnController extends Controller
{
    /** Relaciones con las que se responde la venta (detalle de C3). */
    public const SALE_WITH = ['saleItems', 'payments.creditNote', 'cashier', 'customer', 'authorizedBy', 'saleReturns.saleReturnItems', 'saleReturns.creditNote'];

    public function __construct(private readonly ReturnService $returns) {}

    /** POST /sales/{folio}/cancel (pos.cancel_sale) */
    public function cancel(Request $request, string $folio): JsonResponse
    {
        $data = $request->validate(['reason' => ['required', 'string', 'min:3', 'max:255']], [], ['reason' => 'motivo']);
        $sale = $this->find($folio);

        return $sale instanceof JsonResponse ? $sale : response()->json([
            'message' => "Venta {$sale->folio} cancelada. Lo vendido regresó al inventario.",
            'data' => new SaleResource($this->returns->cancel($sale, $request->user(), $data['reason'])),
        ]);
    }

    /** POST /sales/{folio}/returns (pos.refund) */
    public function store(Request $request, string $folio): JsonResponse
    {
        $data = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.sale_item_id' => ['required', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'reason' => ['required', 'string', 'min:3', 'max:255'],
            'refund_method' => ['required', 'in:cash,card,transfer,credit_note'],
            'returns_to_inventory' => ['nullable', 'boolean'],
        ], [], ['items' => 'piezas a devolver', 'items.*.quantity' => 'cantidad', 'reason' => 'motivo', 'refund_method' => 'forma de reembolso']);

        $sale = $this->find($folio);
        if ($sale instanceof JsonResponse) {
            return $sale;
        }

        $return = $this->returns->refund($sale, $request->user(), $data);
        $note = $return->creditNote;

        return response()->json([
            'message' => $note
                ? "Devolución {$return->folio} registrada. Nota de crédito {$note->folio} por $".number_format((float) $note->amount, 2).'.'
                : "Devolución {$return->folio} registrada por $".number_format((float) $return->total, 2).'.',
            'return' => ['folio' => $return->folio, 'total' => (float) $return->total, 'credit_note_folio' => $note?->folio],
            'data' => new SaleResource($sale->fresh(self::SALE_WITH)),
        ], 201);
    }

    /** GET /credit-notes?customer_id=&folio= — notas vigentes con saldo para cobrar (pos.sell) */
    public function creditNotes(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'customer_id' => ['nullable', 'integer'],
            'folio' => ['nullable', 'string', 'max:20'],
        ]);

        $notes = CreditNote::with(['customer', 'saleReturns.sale'])
            ->where('status', 'active')
            ->where('balance', '>', 0)
            ->where(fn ($q) => $q->whereNull('valid_until')->orWhere('valid_until', '>=', now()->toDateString()))
            ->when($filters['customer_id'] ?? null, fn ($q, $id) => $q->where('customer_id', $id))
            ->when($filters['folio'] ?? null, fn ($q, $f) => $q->where('folio', mb_strtoupper(trim($f))))
            ->latest('id')
            ->limit(100)
            ->get();

        return response()->json(['data' => $notes->map(fn (CreditNote $n) => [
            'folio' => $n->folio,
            'customer' => $n->customer ? ['id' => $n->customer->id, 'name' => trim("{$n->customer->name} {$n->customer->last_name}")] : null,
            'sale_folio' => $n->saleReturns->first()?->sale?->folio,
            'amount' => (float) $n->amount,
            'balance' => (float) $n->balance,
            'valid_until' => $n->valid_until?->toDateString(),
            'created_at' => $n->created_at?->toIso8601String(),
        ])]);
    }

    private function find(string $folio): Sale|JsonResponse
    {
        return Sale::where('folio', $folio)->first()
            ?? response()->json(['message' => "No existe la venta {$folio}.", 'code' => 'NOT_FOUND'], 404);
    }
}
