<?php

namespace App\Services\Pos;

use App\Models\CreditNote;
use App\Models\Payment;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\SaleReturnItem;
use App\Models\User;
use App\Services\AuditService;
use App\Services\Cash\CashShiftService;
use App\Services\FolioService;
use App\Services\Inventory\InventoryService;
use App\Services\SettingsService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Cancelaciones, devoluciones y notas de crédito del punto de venta (C3 · RF-03).
 *  - Cancelar: deja la venta sin efecto (sus pagos ya no cuentan en el corte) y regresa todo al stock.
 *    Solo mientras siga abierto el turno en que se cobró; después se hace una devolución.
 *  - Devolver: regresa piezas (todas o algunas) con reembolso en efectivo, a la tarjeta,
 *    por transferencia o en nota de crédito. El efectivo sale del turno abierto de quien devuelve.
 *  - Nota de crédito: saldo del cliente que se usa como forma de pago al cobrar.
 */
class ReturnService
{
    public function __construct(
        private readonly InventoryService $inventory,
        private readonly CashShiftService $cash,
        private readonly FolioService $folios,
        private readonly SettingsService $settings,
        private readonly AuditService $audit,
    ) {}

    public function cancel(Sale $sale, User $by, string $reason): Sale
    {
        return DB::transaction(function () use ($sale, $by, $reason) {
            $sale = Sale::with(['saleItems', 'cashShift', 'payments'])->lockForUpdate()->findOrFail($sale->id);

            if ($sale->status !== 'paid') {
                throw ValidationException::withMessages(['status' => 'Solo se cancela una venta pagada y sin devoluciones.']);
            }
            if ($sale->cashShift?->status !== 'open') {
                throw ValidationException::withMessages(['status' => 'El turno en que se cobró ya se cerró: registra una devolución.']);
            }
            if ($sale->invoice_id) {
                throw ValidationException::withMessages(['status' => 'La venta ya se facturó: cancela primero la factura.']);
            }
            if ($sale->saleItems->contains(fn (SaleItem $i) => in_array($i->type, ['service_order', 'additional_charge'], true))) {
                throw ValidationException::withMessages(['status' => 'El cobro de una entrega de equipo no se cancela desde ventas.']);
            }

            foreach ($sale->saleItems as $item) {
                if ($item->product_id && $item->type === 'product') {
                    $this->inventory->move($item->product_id, 'sale_return', $item->quantity, $by,
                        "Cancelación de la venta {$sale->folio}", ['sale_id' => $sale->id]);
                }
            }

            // Lo que se pagó con nota de crédito vuelve a la nota
            foreach ($sale->payments->whereNotNull('credit_note_id') as $payment) {
                $this->restoreCreditNote($payment);
            }

            $sale->forceFill([
                'status' => 'cancelled',
                'cancelled_by' => $by->id,
                'cancelled_at' => now(),
                'cancellation_reason' => $reason,
            ])->save();

            $this->audit->log('pos', 'sale_cancelled', "Canceló la venta {$sale->folio}: {$reason}", $by->id, 'sales', $sale->id);

            return $this->fresh($sale);
        });
    }

    /**
     * @param  array{items: array<int, array{sale_item_id: int, quantity: int}>, reason: string, refund_method: string, returns_to_inventory?: bool}  $data
     */
    public function refund(Sale $sale, User $by, array $data): SaleReturn
    {
        return DB::transaction(function () use ($sale, $by, $data) {
            $sale = Sale::with('saleItems')->lockForUpdate()->findOrFail($sale->id);

            if (! in_array($sale->status, ['paid', 'partially_returned'], true)) {
                throw ValidationException::withMessages(['status' => 'Esta venta no admite devoluciones.']);
            }

            $days = (int) $this->settings->get('return_days', 7);
            if ($sale->paid_at && $sale->paid_at->copy()->addDays($days)->endOfDay()->isPast()) {
                throw ValidationException::withMessages(['status' => "Pasaron más de {$days} días desde la compra: ya no se aceptan devoluciones."]);
            }

            $method = $data['refund_method'];
            $shift = $this->cash->current($by);
            if ($method === 'cash' && ! $shift) {
                throw ValidationException::withMessages(['refund_method' => 'Para regresar efectivo abre tu turno de caja.']);
            }

            // Lo que realmente pagó el cliente por cada pieza (con descuentos e IVA)
            $lineTotal = (float) $sale->saleItems->sum('subtotal');
            $factor = $lineTotal > 0 ? (float) $sale->total / $lineTotal : 1;
            $toStock = (bool) ($data['returns_to_inventory'] ?? true);

            $rows = [];
            foreach ($data['items'] as $i => $row) {
                $item = $sale->saleItems->firstWhere('id', (int) $row['sale_item_id']);

                if (! $item || $item->type === 'service_order' || $item->type === 'additional_charge') {
                    throw ValidationException::withMessages(["items.{$i}.sale_item_id" => 'Ese renglón no es de esta venta o no se puede devolver.']);
                }

                $available = $item->quantity - $item->returned_quantity;
                $quantity = (int) $row['quantity'];
                if ($quantity > $available) {
                    throw ValidationException::withMessages(["items.{$i}.quantity" => "De «{$item->description}» solo se pueden devolver {$available}."]);
                }

                $rows[] = [$item, $quantity, round((float) $item->subtotal / $item->quantity * $quantity * $factor, 2)];
            }

            $total = round(array_sum(array_column($rows, 2)), 2);

            $note = null;
            if ($method === 'credit_note') {
                $note = CreditNote::create([
                    'folio' => $this->folios->next('credit_note'),
                    'customer_id' => $sale->customer_id,
                    'amount' => $total,
                    'balance' => $total,
                    'valid_until' => now()->addDays((int) $this->settings->get('credit_note_valid_days', 90))->toDateString(),
                    'status' => 'active',
                    'created_by' => $by->id,
                ]);
            }

            $return = SaleReturn::create([
                'folio' => $this->folios->next('sale_return'),
                'sale_id' => $sale->id,
                'cash_shift_id' => $shift?->id,
                'user_id' => $by->id,
                'reason' => $data['reason'],
                'total' => $total,
                'refund_method' => $method,
                'credit_note_id' => $note?->id,
            ]);

            foreach ($rows as [$item, $quantity, $amount]) {
                $returnsToStock = $toStock && $item->product_id && $item->type === 'product';

                SaleReturnItem::create([
                    'sale_return_id' => $return->id,
                    'sale_item_id' => $item->id,
                    'quantity' => $quantity,
                    'amount' => $amount,
                    'returns_to_inventory' => $returnsToStock,
                ]);

                $item->increment('returned_quantity', $quantity);

                if ($returnsToStock) {
                    $this->inventory->move($item->product_id, 'sale_return', $quantity, $by,
                        "Devolución {$return->folio} de la venta {$sale->folio}", ['sale_id' => $sale->id, 'sale_return_id' => $return->id]);
                }
            }

            $pending = $sale->saleItems->fresh()->contains(fn (SaleItem $i) => $i->returned_quantity < $i->quantity);
            $sale->forceFill(['status' => $pending ? 'partially_returned' : 'returned'])->save();

            $this->audit->log('pos', 'sale_returned',
                "Devolución {$return->folio} de la venta {$sale->folio} por \${$total} ({$method}): {$data['reason']}",
                $by->id, 'sale_returns', $return->id);

            return $return->load(['saleReturnItems', 'creditNote', 'sale']);
        });
    }

    /**
     * Al cobrar: valida la nota de crédito y descuenta lo que se usa de su saldo.
     * Se llama dentro de la transacción del cobro.
     */
    public function applyCreditNote(string $folio, float $amount, ?int $customerId): CreditNote
    {
        $note = CreditNote::lockForUpdate()->where('folio', mb_strtoupper(trim($folio)))->first();

        if (! $note || $note->status !== 'active') {
            throw ValidationException::withMessages(['payments' => "La nota de crédito {$folio} no existe o ya se usó."]);
        }
        if ($note->valid_until && $note->valid_until->endOfDay()->isPast()) {
            $note->forceFill(['status' => 'expired'])->save();
            throw ValidationException::withMessages(['payments' => "La nota de crédito {$folio} ya venció."]);
        }
        if ($note->customer_id && $customerId && $note->customer_id !== $customerId) {
            throw ValidationException::withMessages(['payments' => "La nota de crédito {$folio} es de otro cliente."]);
        }
        if ($amount - (float) $note->balance > 0.005) {
            throw ValidationException::withMessages(['payments' => "A la nota {$folio} solo le quedan $".number_format((float) $note->balance, 2).'.']);
        }

        $balance = round((float) $note->balance - $amount, 2);
        $note->forceFill(['balance' => $balance, 'status' => $balance <= 0 ? 'applied' : 'active'])->save();

        return $note;
    }

    /** Una venta cancelada que se pagó con nota de crédito le devuelve el saldo. */
    private function restoreCreditNote(Payment $payment): void
    {
        $note = CreditNote::lockForUpdate()->find($payment->credit_note_id);
        if (! $note) {
            return;
        }

        $note->forceFill([
            'balance' => min((float) $note->amount, round((float) $note->balance + (float) $payment->amount, 2)),
            'status' => 'active',
        ])->save();
    }

    private function fresh(Sale $sale): Sale
    {
        return $sale->fresh(['saleItems', 'payments.creditNote', 'cashier', 'customer', 'authorizedBy', 'saleReturns.saleReturnItems', 'saleReturns.creditNote']);
    }
}
