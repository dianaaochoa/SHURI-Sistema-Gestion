<?php

namespace Tests\Feature\Ai;

use App\Models\AiSuggestion;
use App\Models\Category;
use App\Models\Customer;
use App\Models\OrderStatus;
use App\Models\Product;
use App\Models\Quote;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * Cotización automática por IA (J3): la IA elige piezas y mano de obra de listas cerradas
 * y los precios salen del catálogo. El borrador se envía con el flujo normal de /send.
 */
class QuoteDraftAssistantTest extends TestCase
{
    use RefreshDatabase;

    protected string $seeder = CatalogSeeder::class;

    protected bool $seed = true;

    private User $head;

    private User $technician;

    private ServiceOrder $order;

    private Product $screen;

    private Product $flex;

    private Product $otherModel;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.gemini.key' => 'clave-de-prueba',
            'services.gemini.model' => 'gemini-prueba',
            'services.gemini.retries' => 0,
        ]);
        Http::preventStrayRequests();
        Mail::fake();

        $this->head = User::factory()->headTechnician()->create();
        $this->technician = User::factory()->technician()->create();

        $this->screen = $this->product('PAN-A54', 'Pantalla Galaxy A54 AMOLED', 'Galaxy A54', price: 1590, stock: 3);
        $this->flex = $this->product('FLX-A54', 'Flex de pantalla Galaxy A54', 'Galaxy A54', price: 350, stock: 0);
        $this->otherModel = $this->product('PAN-A14', 'Pantalla Galaxy A14', 'Galaxy A14', price: 690, stock: 5);

        $customer = Customer::factory()->create(['name' => 'Ana Pérez', 'email' => 'ana@correo.com']);
        $device = $customer->devices()->create(['type' => 'Celular', 'brand' => 'Samsung', 'model' => 'Galaxy A54']);
        $this->order = ServiceOrder::create([
            'folio' => 'OS-AI-00001',
            'customer_id' => $customer->id,
            'device_id' => $device->id,
            'status_id' => OrderStatus::idFor(OrderStatus::DIAGNOSING),
            'technician_id' => $this->technician->id,
            'reported_issue' => 'Se cayó y la pantalla quedó negra.',
            'received_by' => $this->head->id,
        ]);
    }

    private function product(string $sku, string $name, string $compatible, float $price, int $stock): Product
    {
        return Product::create([
            'category_id' => Category::where('name', 'Pantallas')->value('id'),
            'sku' => $sku,
            'name' => $name,
            'brand' => 'Samsung',
            'compatible_with' => $compatible,
            'type' => 'part',
            'usable_in_workshop' => true,
            'purchase_price' => round($price / 2, 2),
            'sale_price' => $price,
            'stock' => $stock,
            'min_stock' => 1,
        ]);
    }

    private function as(User $user, string $method, string $uri, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($user->createToken('PC', ['staff'])->plainTextToken)->json($method, $uri, $data);
    }

    /** El técnico registra su diagnóstico (nivel Medio = id 3) y queda el presupuesto por cotizar */
    private function diagnose(): string
    {
        $this->as($this->technician, 'POST', "/api/v1/my/orders/{$this->order->folio}/diagnosis", [
            'outcome' => 'repairable',
            'diagnosis' => 'Display AMOLED dañado por golpe; requiere cambio de pantalla.',
            'failure_cause' => 'Golpe',
            'labor_level_id' => 3,
            'estimated_minutes' => 60,
        ])->assertOk();

        return Quote::where('service_order_id', $this->order->id)->value('folio');
    }

    private function fakeGemini(array $json): void
    {
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => ['role' => 'model', 'parts' => [['text' => json_encode($json)]]],
                'finishReason' => 'STOP',
            ]],
            'usageMetadata' => ['promptTokenCount' => 500, 'candidatesTokenCount' => 150],
        ])]);
    }

    private function aiDraft(array $overrides = []): array
    {
        return $overrides + [
            'parts' => [
                ['product_id' => $this->screen->id, 'quantity' => 1, 'reason' => 'Display dañado'],
                ['product_id' => 999999, 'quantity' => 1, 'reason' => 'Id inventado'],
                ['product_id' => $this->otherModel->id, 'quantity' => 1, 'reason' => 'Pieza de otro modelo'],
            ],
            'missing_parts' => ['Adhesivo B-7000'],
            'labor_level_id' => 3,
            'customer_note' => 'Cambiaremos la pantalla dañada por el golpe.',
            'warnings' => [],
        ];
    }

    public function test_head_gets_a_draft_with_catalog_prices_and_sends_it(): void
    {
        $folio = $this->diagnose();
        $this->fakeGemini($this->aiDraft());

        $draft = $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")->assertOk()->json('data');

        // Solo la pantalla compatible; el id inventado y la pantalla de A14 se descartan
        $this->assertCount(2, $draft['items']);
        $this->assertSame(['type' => 'part', 'product_id' => $this->screen->id, 'quantity' => 1], array_intersect_key($draft['items'][0], array_flip(['type', 'product_id', 'quantity'])));
        $this->assertEquals(1590, $draft['items'][0]['unit_price']);
        $this->assertSame(['type' => 'labor', 'labor_level_id' => 3], array_intersect_key($draft['items'][1], array_flip(['type', 'labor_level_id'])));
        $this->assertEquals(580, $draft['labor_amount']);
        $this->assertEquals(1590, $draft['parts_amount']);
        $this->assertEquals(2170, $draft['total']);
        $this->assertSame('technician', $draft['labor_source']);
        $this->assertSame(['Adhesivo B-7000'], $draft['missing_parts']);
        $this->assertStringContainsString('fuera del inventario', implode(' ', $draft['warnings']));
        $this->assertSame('Cambiaremos la pantalla dañada por el golpe.', $draft['customer_note']);

        // Al prompt van el diagnóstico y la lista de piezas, sin precios ni datos del cliente
        Http::assertSent(function (Request $request) {
            $prompt = $request['contents'][0]['parts'][0]['text'];

            return str_contains($prompt, 'Display AMOLED dañado por golpe')
                && str_contains($prompt, "{$this->screen->id} | Pantalla Galaxy A54 AMOLED")
                && str_contains($prompt, 'Nivel de mano de obra que eligió el técnico: 3 | Medio')
                && ! str_contains($prompt, 'Pantalla Galaxy A14')
                && ! str_contains($prompt, '1590')
                && ! str_contains($prompt, 'Ana Pérez');
        });

        // Nada se guardó todavía en el presupuesto
        $quote = Quote::where('folio', $folio)->first();
        $this->assertSame('to_quote', $quote->status);
        $this->assertSame(0, $quote->quoteItems()->count());

        $record = AiSuggestion::findOrFail($draft['suggestion_id']);
        $this->assertSame('quote_draft', $record->type);
        $this->assertSame($this->head->id, $record->user_id);

        // El jefe envía las líneas tal cual: el total enviado coincide con el borrador
        $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/send", [
            'items' => $draft['items'],
            'customer_note' => $draft['customer_note'],
        ])->assertOk();

        $quote->refresh();
        $this->assertSame('pending', $quote->status);
        $this->assertEquals($draft['total'], (float) $quote->labor_amount + (float) $quote->parts_amount);
    }

    public function test_repeated_parts_are_merged_and_stock_is_checked(): void
    {
        $folio = $this->diagnose();
        $this->fakeGemini($this->aiDraft(['missing_parts' => [], 'parts' => [
            ['product_id' => $this->screen->id, 'quantity' => 2, 'reason' => 'a'],
            ['product_id' => $this->screen->id, 'quantity' => 2, 'reason' => 'b'],
            ['product_id' => $this->flex->id, 'quantity' => 50, 'reason' => 'c'],
        ]]));

        $draft = $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")->assertOk()->json('data');

        // 2 + 2 pantallas con 3 en existencia; el flex se limita a 5 piezas y no hay existencias
        $this->assertSame(4, $draft['items'][0]['quantity']);
        $this->assertTrue($draft['items'][0]['out_of_stock']);
        $this->assertSame(5, $draft['items'][1]['quantity']);
        $this->assertTrue($draft['items'][1]['out_of_stock']);
        $this->assertEquals(1590 * 4 + 350 * 5, $draft['parts_amount']);
        $this->assertCount(2, array_filter($draft['warnings'], fn ($w) => str_contains($w, 'Sin existencias')));
    }

    public function test_technician_labor_level_wins_over_the_ai(): void
    {
        $folio = $this->diagnose();
        $this->fakeGemini($this->aiDraft(['labor_level_id' => 4]));

        $draft = $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")->assertOk()->json('data');

        $this->assertSame(3, $draft['items'][1]['labor_level_id']);
        $this->assertSame('technician', $draft['labor_source']);
        $this->assertStringContainsString('La IA sugiere mano de obra «Alto»', implode(' ', $draft['warnings']));
    }

    public function test_uses_the_ai_labor_level_when_the_technician_left_none(): void
    {
        $folio = $this->diagnose();
        Quote::where('folio', $folio)->update(['labor_level_id' => null]);
        $this->fakeGemini($this->aiDraft(['labor_level_id' => 4]));

        $draft = $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")->assertOk()->json('data');

        $this->assertSame('ai', $draft['labor_source']);
        $this->assertSame(4, $draft['items'][1]['labor_level_id']);
    }

    public function test_invalid_labor_level_leaves_labor_out_with_a_warning(): void
    {
        $folio = $this->diagnose();
        Quote::where('folio', $folio)->update(['labor_level_id' => null]);
        $this->fakeGemini($this->aiDraft(['labor_level_id' => 999]));

        $draft = $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")->assertOk()->json('data');

        $this->assertNull($draft['labor_source']);
        $this->assertSame([], array_filter($draft['items'], fn ($i) => $i['type'] === 'labor'));
        $this->assertStringContainsString('Elige el nivel de mano de obra', implode(' ', $draft['warnings']));
    }

    public function test_only_quotes_to_be_priced(): void
    {
        $folio = $this->diagnose();
        Quote::where('folio', $folio)->update(['status' => 'pending']);
        Http::fake();

        $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")
            ->assertStatus(422)->assertJsonValidationErrors('status');

        Http::assertNothingSent();
    }

    public function test_unknown_quote_returns_404(): void
    {
        $this->as($this->head, 'POST', '/api/v1/quotes/COT-0000-00000/ai-draft')->assertNotFound();
    }

    public function test_technician_cannot_request_a_draft(): void
    {
        $folio = $this->diagnose();

        $this->as($this->technician, 'POST', "/api/v1/quotes/{$folio}/ai-draft")->assertForbidden();
    }

    public function test_ai_failure_returns_503_and_is_logged(): void
    {
        $folio = $this->diagnose();
        Http::fake(['generativelanguage.googleapis.com/*' => Http::response(['error' => ['message' => 'high demand']], 503)]);

        $this->as($this->head, 'POST', "/api/v1/quotes/{$folio}/ai-draft")
            ->assertStatus(503)->assertJson(['code' => 'AI_UNAVAILABLE']);

        $record = AiSuggestion::where('type', 'quote_draft')->sole();
        $this->assertSame('failed', $record->status);
        $this->assertSame($this->order->id, $record->service_order_id);
    }
}
