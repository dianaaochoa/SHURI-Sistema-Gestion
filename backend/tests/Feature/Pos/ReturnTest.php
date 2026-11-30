<?php

namespace Tests\Feature\Pos;

use App\Models\CashShift;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * C3 · Cancelar ventas, devoluciones y notas de crédito (RF-03).
 */
class ReturnTest extends TestCase
{
    use RefreshDatabase;

    protected string $seeder = CatalogSeeder::class;

    protected bool $seed = true;

    private User $cashier;

    private CashShift $shift;

    private Product $product;

    private Customer $customer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->cashier = User::factory()->cashier()->create(['cash_register_id' => 1]);
        $this->shift = CashShift::create([
            'cash_register_id' => 1, 'user_id' => $this->cashier->id, 'opened_at' => now(),
            'opening_amount' => 1000, 'status' => 'open',
        ]);
        $this->product = Product::create([
            'category_id' => Category::where('name', 'Audífonos')->value('id'),
            'sku' => 'AUD-RET', 'name' => 'Audífonos de prueba', 'type' => 'accessory',
            'purchase_price' => 400, 'sale_price' => 500, 'stock' => 10,
        ]);
        $this->customer = Customer::factory()->create();
    }

    private function as(string $method, string $uri, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($this->cashier->createToken('Caja', ['staff'])->plainTextToken)->json($method, $uri, $data);
    }

    /** Vende 3 piezas de $500 en efectivo y regresa la respuesta. */
    private function sale(array $payments = [['method' => 'cash']]): TestResponse
    {
        return $this->as('POST', '/api/v1/sales', [
            'customer_id' => $this->customer->id,
            'items' => [['type' => 'product', 'product_id' => $this->product->id, 'quantity' => 3]],
            'payments' => $payments,
        ])->assertCreated();
    }

    private function expectedCash(): float
    {
        return (float) DB::table('v_shift_cash_summary')->where('cash_shift_id', $this->shift->id)->value('expected_cash');
    }

    public function test_cancelling_a_sale_returns_the_stock_and_takes_it_out_of_the_cut(): void
    {
        $folio = $this->sale()->json('data.folio');
        $this->assertSame(7, $this->product->fresh()->stock);
        $this->assertSame(2500.0, $this->expectedCash());

        $this->as('POST', "/api/v1/sales/{$folio}/cancel", ['reason' => 'El cliente se arrepintió'])
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled')
            ->assertJsonPath('data.cancellation_reason', 'El cliente se arrepintió');

        $this->assertSame(10, $this->product->fresh()->stock);
        $this->assertSame(1000.0, $this->expectedCash());
        $this->assertDatabaseHas('audit_logs', ['action' => 'sale_cancelled', 'user_id' => $this->cashier->id]);

        // Una venta cancelada ya no se cancela ni se devuelve
        $this->as('POST', "/api/v1/sales/{$folio}/cancel", ['reason' => 'Otra vez'])->assertUnprocessable();
    }

    public function test_a_sale_from_a_closed_shift_is_returned_not_cancelled(): void
    {
        $folio = $this->sale()->json('data.folio');
        $this->shift->update(['status' => 'closed', 'closed_at' => now()]);

        $this->as('POST', "/api/v1/sales/{$folio}/cancel", ['reason' => 'Tarde'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status' => 'El turno en que se cobró ya se cerró: registra una devolución.']);
    }

    public function test_partial_cash_return_refunds_from_the_shift_and_restocks(): void
    {
        $sale = $this->sale()->json('data');
        $itemId = $sale['items'][0]['id'];

        $this->as('POST', "/api/v1/sales/{$sale['folio']}/returns", [
            'items' => [['sale_item_id' => $itemId, 'quantity' => 1]],
            'reason' => 'No le quedó',
            'refund_method' => 'cash',
        ])
            ->assertCreated()
            ->assertJsonPath('return.total', 500)
            ->assertJsonPath('data.status', 'partially_returned')
            ->assertJsonPath('data.items.0.returned_quantity', 1)
            ->assertJsonPath('data.returns.0.refund_method', 'cash');

        $this->assertSame(8, $this->product->fresh()->stock);
        $this->assertSame(2000.0, $this->expectedCash());

        // No se puede devolver más de lo que queda
        $this->as('POST', "/api/v1/sales/{$sale['folio']}/returns", [
            'items' => [['sale_item_id' => $itemId, 'quantity' => 3]],
            'reason' => 'Todo', 'refund_method' => 'cash',
        ])->assertUnprocessable()->assertJsonValidationErrors('items.0.quantity');

        // Con devoluciones ya no se cancela
        $this->as('POST', "/api/v1/sales/{$sale['folio']}/cancel", ['reason' => 'Ya no'])->assertUnprocessable();
    }

    public function test_a_damaged_return_does_not_go_back_to_stock(): void
    {
        $sale = $this->sale()->json('data');

        $this->as('POST', "/api/v1/sales/{$sale['folio']}/returns", [
            'items' => [['sale_item_id' => $sale['items'][0]['id'], 'quantity' => 3]],
            'reason' => 'Defecto de fábrica', 'refund_method' => 'card', 'returns_to_inventory' => false,
        ])->assertCreated()->assertJsonPath('data.status', 'returned');

        $this->assertSame(7, $this->product->fresh()->stock);
        // A la tarjeta no sale efectivo del cajón
        $this->assertSame(2500.0, $this->expectedCash());
    }

    public function test_credit_note_from_a_return_pays_a_new_sale(): void
    {
        $sale = $this->sale()->json('data');

        $note = $this->as('POST', "/api/v1/sales/{$sale['folio']}/returns", [
            'items' => [['sale_item_id' => $sale['items'][0]['id'], 'quantity' => 2]],
            'reason' => 'Cambio por otro modelo', 'refund_method' => 'credit_note',
        ])->assertCreated()->json('return.credit_note_folio');

        $this->assertMatchesRegularExpression('/^NC-\d{4}-\d{5}$/', $note);
        $this->as('GET', "/api/v1/credit-notes?customer_id={$this->customer->id}")
            ->assertJsonPath('data.0.folio', $note)
            ->assertJsonPath('data.0.balance', 1000)
            ->assertJsonPath('data.0.sale_folio', $sale['folio']);

        // Nueva venta de $1,500: $1,000 con la nota y $500 en efectivo
        $this->as('POST', '/api/v1/sales', [
            'customer_id' => $this->customer->id,
            'items' => [['type' => 'product', 'product_id' => $this->product->id, 'quantity' => 3]],
            'payments' => [['method' => 'credit_note', 'credit_note_folio' => $note, 'amount' => 1000], ['method' => 'cash', 'amount' => 500]],
        ])->assertCreated()->assertJsonPath('data.payments.0.credit_note_folio', $note);

        $this->assertDatabaseHas('credit_notes', ['folio' => $note, 'balance' => 0, 'status' => 'applied']);

        // Ya no tiene saldo
        $this->as('POST', '/api/v1/sales', [
            'items' => [['type' => 'product', 'product_id' => $this->product->id]],
            'payments' => [['method' => 'credit_note', 'credit_note_folio' => $note]],
        ])->assertUnprocessable()->assertJsonValidationErrors('payments');
    }

    public function test_technician_cannot_cancel_or_return(): void
    {
        $folio = $this->sale()->json('data.folio');
        $this->cashier = User::factory()->technician()->create();

        $this->as('POST', "/api/v1/sales/{$folio}/cancel", ['reason' => 'No'])->assertForbidden();
        $this->as('POST', "/api/v1/sales/{$folio}/returns", ['items' => [], 'reason' => 'No', 'refund_method' => 'cash'])->assertForbidden();
    }
}
