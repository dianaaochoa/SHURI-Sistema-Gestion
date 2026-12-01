<?php

namespace Tests\Feature\Workshop;

use App\Models\Customer;
use App\Models\OrderStatus;
use App\Models\ServiceOrder;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * Fotos de la orden: las que sube caja al recibir el equipo las ve el técnico (y al revés),
 * porque se guardan en la base y no en el navegador de quien las tomó.
 */
class OrderPhotoTest extends TestCase
{
    use RefreshDatabase;

    protected string $seeder = CatalogSeeder::class;

    protected bool $seed = true;

    private User $cashier;

    private User $technician;

    private User $head;

    private ServiceOrder $order;

    protected function setUp(): void
    {
        parent::setUp();

        $this->cashier = User::factory()->cashier()->create(['name' => 'Sofía Cajera']);
        $this->technician = User::factory()->technician()->create(['name' => 'Felix Técnico']);
        $this->head = User::factory()->headTechnician()->create();

        $customer = Customer::factory()->create();
        $device = $customer->devices()->create(['type' => 'Celular', 'brand' => 'Apple', 'model' => 'iPhone 11']);
        $this->order = ServiceOrder::create([
            'folio' => 'OS-TEST-00001', 'customer_id' => $customer->id, 'device_id' => $device->id,
            'status_id' => OrderStatus::idFor(OrderStatus::DIAGNOSING), 'reported_issue' => 'Pantalla estrellada.',
            'received_by' => $this->cashier->id, 'technician_id' => $this->technician->id,
        ]);
    }

    private function as(User $user, string $method, string $uri, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($user->createToken('PC', ['staff'])->plainTextToken)->json($method, $uri, $data);
    }

    private function photos(int $count): array
    {
        return array_map(fn ($i) => UploadedFile::fake()->image("foto-{$i}.jpg", 640, 480), range(1, $count));
    }

    public function test_reception_photos_from_the_counter_are_seen_by_the_technician(): void
    {
        $this->as($this->cashier, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'intake', 'photos' => $this->photos(2)])
            ->assertCreated()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.type', 'intake')
            ->assertJsonPath('data.0.user', 'Sofía Cajera');

        $url = $this->as($this->technician, 'GET', '/api/v1/my/orders/OS-TEST-00001')
            ->assertOk()
            ->assertJsonCount(2, 'data.photos')
            ->assertJsonPath('data.photos.0.name', 'foto-1.jpg')
            ->json('data.photos.0.url');

        // El enlace firmado abre la imagen sin token; sin firma, no
        $this->app['auth']->forgetGuards();
        $this->withoutToken()->get($url)->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->get('/api/v1/order-photos/1/content')->assertForbidden();

        // Queda en la bitácora de la orden
        $this->assertDatabaseHas('order_logs', ['service_order_id' => $this->order->id, 'description' => '2 fotos de recepción agregadas por Sofía Cajera']);
    }

    public function test_technician_adds_evidence_by_stage_and_the_head_sees_it(): void
    {
        $this->as($this->technician, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'evidence', 'stage' => 'diagnosis', 'photos' => $this->photos(1)])
            ->assertCreated()
            ->assertJsonPath('data.0.stage', 'diagnosis');

        $this->as($this->head, 'GET', '/api/v1/service-orders/OS-TEST-00001')
            ->assertOk()
            ->assertJsonPath('data.photos.0.stage', 'diagnosis')
            ->assertJsonPath('data.photos.0.user', 'Felix Técnico');

        // La etapa es obligatoria en las evidencias
        $this->as($this->technician, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'evidence', 'photos' => $this->photos(1)])
            ->assertUnprocessable()->assertJsonValidationErrors(['stage']);
    }

    public function test_a_technician_cannot_add_photos_to_someone_elses_order(): void
    {
        $other = User::factory()->technician()->create();

        $this->as($other, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'evidence', 'stage' => 'repair', 'photos' => $this->photos(1)])
            ->assertForbidden();
    }

    public function test_reception_photos_are_limited_to_six_and_only_images_are_accepted(): void
    {
        $this->as($this->cashier, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'intake', 'photos' => $this->photos(5)])->assertCreated();

        $this->as($this->cashier, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'intake', 'photos' => $this->photos(2)])
            ->assertUnprocessable()->assertJsonValidationErrors(['photos']);

        $this->as($this->cashier, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'intake', 'photos' => [UploadedFile::fake()->create('virus.exe', 10)]])
            ->assertUnprocessable()->assertJsonValidationErrors(['photos.0']);
    }

    public function test_only_the_author_or_the_head_removes_a_photo(): void
    {
        $id = $this->as($this->cashier, 'POST', '/api/v1/service-orders/OS-TEST-00001/photos', ['type' => 'intake', 'photos' => $this->photos(1)])
            ->json('data.0.id');

        $this->as($this->technician, 'DELETE', "/api/v1/order-photos/{$id}")->assertForbidden();
        $this->as($this->head, 'DELETE', "/api/v1/order-photos/{$id}")->assertOk();

        $this->assertDatabaseMissing('order_files', ['id' => $id]);
    }
}
