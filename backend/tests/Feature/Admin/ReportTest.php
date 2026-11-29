<?php

namespace Tests\Feature\Admin;

use App\Models\CashShift;
use App\Models\Category;
use App\Models\Customer;
use App\Models\OrderStatus;
use App\Models\Product;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * Reportes desde las vistas de la BD (C9, AD1, AD2).
 */
class ReportTest extends TestCase
{
    use RefreshDatabase;

    protected string $seeder = CatalogSeeder::class;

    protected bool $seed = true;

    private function as(User $user, string $method, string $uri, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($user->createToken('PC', ['staff'])->plainTextToken)->json($method, $uri, $data);
    }

    public function test_daily_revenue_splits_counter_sales_from_repairs(): void
    {
        $cashier = User::factory()->cashier()->create(['cash_register_id' => 1]);
        CashShift::create(['cash_register_id' => 1, 'user_id' => $cashier->id, 'opened_at' => now(), 'opening_amount' => 0, 'status' => 'open']);
        $product = Product::create([
            'category_id' => Category::where('name', 'Audífonos')->value('id'),
            'sku' => 'AUD-REP', 'name' => 'Audífonos', 'type' => 'accessory', 'purchase_price' => 100, 'sale_price' => 300, 'stock' => 5,
        ]);
        $customer = Customer::factory()->create();
        $device = $customer->devices()->create(['type' => 'Celular', 'brand' => 'Xiaomi', 'model' => 'Redmi 12']);
        $order = ServiceOrder::create([
            'folio' => 'OS-TEST-00001', 'customer_id' => $customer->id, 'device_id' => $device->id,
            'status_id' => OrderStatus::idFor(OrderStatus::NOT_REPAIRABLE), 'reported_issue' => 'No enciende.', 'received_by' => $cashier->id,
        ]);

        $this->as($cashier, 'POST', '/api/v1/sales', ['items' => [['type' => 'product', 'product_id' => $product->id, 'quantity' => 2]], 'payments' => [['method' => 'cash']]])->assertCreated();
        $this->as($cashier, 'POST', '/api/v1/sales', ['items' => [['type' => 'service_order', 'folio' => $order->folio]], 'payments' => [['method' => 'cash']]])->assertCreated();

        $admin = User::factory()->admin()->create();
        $today = now()->toDateString();

        $this->as($admin, 'GET', "/api/v1/reports/daily-revenue?from={$today}&to={$today}")
            ->assertOk()
            ->assertJsonPath('data.0.counter_sales', 1)
            ->assertJsonPath('data.0.counter_total', 600)
            ->assertJsonPath('data.0.repairs_count', 1)
            ->assertJsonPath('data.0.repairs_total', 300);

        $this->as($admin, 'GET', '/api/v1/reports/technicians')->assertOk();
        $this->as($admin, 'GET', '/api/v1/reports/ratings')->assertOk()->assertJsonPath('average', null);
        $this->as($cashier, 'GET', '/api/v1/reports/daily-revenue')->assertForbidden();
    }
}
