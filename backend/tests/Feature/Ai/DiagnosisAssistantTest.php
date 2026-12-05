<?php

namespace Tests\Feature\Ai;

use App\Models\AiSuggestion;
use App\Models\Category;
use App\Models\Customer;
use App\Models\OrderStatus;
use App\Models\Product;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * Diagnóstico asistido por IA en el banco de trabajo del técnico.
 * La IA solo sugiere: todo lo que devuelve se valida contra el inventario y el catálogo.
 */
class DiagnosisAssistantTest extends TestCase
{
    use RefreshDatabase;

    protected string $seeder = CatalogSeeder::class;

    protected bool $seed = true;

    private User $carlos;

    private Product $battery;

    private Product $port;

    private Product $otherModel;

    private static int $folio = 0;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.gemini.key' => 'clave-de-prueba',
            'services.gemini.model' => 'gemini-prueba',
            'services.gemini.retries' => 0,
        ]);
        Http::preventStrayRequests();

        $this->carlos = User::factory()->technician()->create();

        $this->battery = $this->product('BAT-A52', 'Batería Galaxy A52', 'Galaxy A52', stock: 3);
        $this->port = $this->product('PUE-USBC', 'Placa de carga USB-C Galaxy serie A', 'Galaxy A32, A52, A54', stock: 0);
        $this->otherModel = $this->product('PAN-A14', 'Pantalla Galaxy A14', 'Galaxy A14', stock: 5);
    }

    private function product(string $sku, string $name, string $compatible, int $stock): Product
    {
        return Product::create([
            'category_id' => Category::where('name', 'Pantallas')->value('id'),
            'sku' => $sku,
            'name' => $name,
            'brand' => 'Samsung',
            'compatible_with' => $compatible,
            'type' => 'part',
            'usable_in_workshop' => true,
            'purchase_price' => 200,
            'sale_price' => 550,
            'stock' => $stock,
            'min_stock' => 1,
        ]);
    }

    private function order(string $status = OrderStatus::DIAGNOSING, ?User $technician = null): ServiceOrder
    {
        $customer = Customer::factory()->create(['name' => 'Ana Pérez']);
        $device = $customer->devices()->create(['type' => 'Celular', 'brand' => 'Samsung', 'model' => 'Galaxy A52']);

        return ServiceOrder::create([
            'folio' => sprintf('OS-AI-%05d', ++self::$folio),
            'customer_id' => $customer->id,
            'device_id' => $device->id,
            'status_id' => OrderStatus::idFor($status),
            'technician_id' => ($technician ?? $this->carlos)->id,
            'reported_issue' => 'Se calienta y se apaga al cargar.',
            'received_by' => $this->carlos->id,
        ]);
    }

    private function as(User $user, string $method, string $uri, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($user->createToken('Tablet', ['staff'])->plainTextToken)->json($method, $uri, $data);
    }

    /** Respuesta de Gemini con el JSON indicado */
    private function fakeGemini(array $json): void
    {
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => ['role' => 'model', 'parts' => [['text' => json_encode($json)]]],
                'finishReason' => 'STOP',
            ]],
            'usageMetadata' => ['promptTokenCount' => 400, 'candidatesTokenCount' => 200, 'thoughtsTokenCount' => 60],
            'modelVersion' => 'gemini-prueba',
        ])]);
    }

    private function suggestion(array $overrides = []): array
    {
        return $overrides + [
            'faults' => [
                [
                    'description' => 'Batería degradada que se sobrecalienta al cargar',
                    'probability' => 'high',
                    'part_ids' => [$this->battery->id, 999999],
                    'missing_parts' => [],
                ],
                [
                    'description' => 'Placa de carga con cortocircuito',
                    'probability' => 'medium',
                    'part_ids' => [$this->port->id, $this->otherModel->id],
                    'missing_parts' => ['Flex de interconexión Galaxy A52'],
                ],
            ],
            'labor_level_id' => 2,
            'estimated_minutes' => 60,
            'diagnosis' => 'Batería inflada con calentamiento al cargar; se recomienda reemplazo.',
            'failure_cause' => 'Desgaste',
            'notes' => 'Medir consumo con tester USB antes de reemplazar.',
        ];
    }

    public function test_technician_gets_a_validated_suggestion(): void
    {
        $this->fakeGemini($this->suggestion());
        $order = $this->order();

        $response = $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis", [
            'findings' => 'La batería se ve abultada.',
        ])->assertOk();

        $data = $response->json('data');

        // Fallas en orden y con las piezas validadas: el id inventado y la pieza de otro modelo se descartan
        $this->assertCount(2, $data['faults']);
        $this->assertSame('high', $data['faults'][0]['probability']);
        $this->assertSame([$this->battery->id], array_column($data['faults'][0]['parts'], 'id'));
        $this->assertTrue($data['faults'][0]['parts'][0]['in_stock']);
        $this->assertSame([$this->port->id], array_column($data['faults'][1]['parts'], 'id'));
        $this->assertFalse($data['faults'][1]['parts'][0]['in_stock']);
        $this->assertSame(['Flex de interconexión Galaxy A52'], $data['faults'][1]['missing_parts']);

        // Campos listos para el formulario de diagnóstico
        $this->assertSame(2, $data['labor_level']['id']);
        $this->assertSame(60, $data['estimated_minutes']);
        $this->assertSame('Desgaste', $data['failure_cause']);
        $this->assertNotEmpty($data['disclaimer']);

        // Al prompt van los síntomas, los hallazgos y solo las piezas compatibles; nunca los datos del cliente
        Http::assertSent(function (Request $request) {
            $prompt = $request['contents'][0]['parts'][0]['text'];

            return str_contains($prompt, 'Se calienta y se apaga al cargar.')
                && str_contains($prompt, 'La batería se ve abultada.')
                && str_contains($prompt, "{$this->battery->id} | Batería Galaxy A52")
                && str_contains($prompt, "{$this->port->id} | Placa de carga")
                && ! str_contains($prompt, 'Pantalla Galaxy A14')
                && ! str_contains($prompt, 'Ana Pérez')
                && $request['generationConfig']['responseSchema']['type'] === 'OBJECT';
        });

        // La consulta queda en la bitácora y la orden no cambia
        $record = AiSuggestion::findOrFail($data['suggestion_id']);
        $this->assertSame('success', $record->status);
        $this->assertSame('diagnosis', $record->type);
        $this->assertSame($order->id, $record->service_order_id);
        $this->assertSame($this->carlos->id, $record->user_id);
        $this->assertSame(400, $record->prompt_tokens);
        $this->assertSame(260, $record->output_tokens);
        $this->assertNull($order->fresh()->diagnosis);
        $this->assertSame(OrderStatus::DIAGNOSING, $order->fresh()->status->code);
    }

    public function test_discards_invalid_labor_level_and_minutes(): void
    {
        $this->fakeGemini($this->suggestion(['labor_level_id' => 999, 'estimated_minutes' => 100000, 'faults' => [
            ['description' => 'Falla X', 'probability' => 'segura', 'part_ids' => [], 'missing_parts' => []],
        ]]));
        $order = $this->order();

        $data = $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")->assertOk()->json('data');

        $this->assertNull($data['labor_level']);
        $this->assertNull($data['estimated_minutes']);
        $this->assertSame('medium', $data['faults'][0]['probability']);
    }

    public function test_only_works_while_diagnosing(): void
    {
        Http::fake();
        $order = $this->order(OrderStatus::ASSIGNED);

        $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")
            ->assertStatus(422)->assertJsonValidationErrors('status');

        Http::assertNothingSent();
    }

    public function test_technician_cannot_use_it_on_someone_elses_order(): void
    {
        Http::fake();
        $order = $this->order(technician: User::factory()->technician()->create());

        $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")->assertNotFound();

        Http::assertNothingSent();
    }

    public function test_cashier_cannot_use_it(): void
    {
        Http::fake();
        $order = $this->order();

        $this->as(User::factory()->cashier()->create(), 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")->assertForbidden();
    }

    public function test_ai_failure_returns_503_and_is_logged(): void
    {
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response(['error' => ['message' => 'high demand']], 503)]);
        $order = $this->order();

        $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")
            ->assertStatus(503)
            ->assertJson(['code' => 'AI_UNAVAILABLE', 'reason' => 'service_error']);

        $record = AiSuggestion::where('service_order_id', $order->id)->sole();
        $this->assertSame('failed', $record->status);
        $this->assertStringContainsString('service_error', $record->error);
    }

    public function test_without_key_the_assistant_is_disabled(): void
    {
        config(['services.gemini.key' => null]);
        Http::fake();
        $order = $this->order();

        $this->as($this->carlos, 'GET', '/api/v1/ai/status')->assertOk()->assertJson(['data' => ['enabled' => false]]);
        $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")
            ->assertStatus(503)->assertJson(['reason' => 'not_configured']);

        Http::assertNothingSent();
    }

    public function test_status_reports_enabled_with_key(): void
    {
        $this->as($this->carlos, 'GET', '/api/v1/ai/status')->assertOk()->assertJson(['data' => ['enabled' => true]]);
    }

    public function test_requests_are_rate_limited_per_user(): void
    {
        $this->fakeGemini($this->suggestion());
        $order = $this->order();

        for ($i = 0; $i < 10; $i++) {
            $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")->assertOk();
        }

        $this->as($this->carlos, 'POST', "/api/v1/my/orders/{$order->folio}/ai-diagnosis")->assertStatus(429);
    }
}
