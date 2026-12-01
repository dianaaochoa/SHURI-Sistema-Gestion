<?php

namespace Tests\Feature\Admin;

use App\Models\LaborLevel;
use App\Models\User;
use App\Services\SettingsService;
use Database\Seeders\CatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * AD9 Configuración del negocio y J9 reglas del taller.
 */
class ConfigurationTest extends TestCase
{
    use RefreshDatabase;

    protected string $seeder = CatalogSeeder::class;

    protected bool $seed = true;

    private User $admin;

    private User $head;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
        $this->head = User::factory()->headTechnician()->create();
    }

    private function as(User $user, string $method, string $uri, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();
        $this->app->forgetInstance(SettingsService::class);

        return $this->withToken($user->createToken('PC', ['staff'])->plainTextToken)->json($method, $uri, $data);
    }

    public function test_staff_reads_the_configuration_with_its_catalogs(): void
    {
        $this->as(User::factory()->cashier()->create(), 'GET', '/api/v1/settings')
            ->assertOk()
            ->assertJsonPath('data.return_days.value', 7)
            ->assertJsonPath('data.receipt_clauses.type', 'json')
            ->assertJsonPath('data.receipt_clauses.value.0.title', 'Diagnóstico')
            ->assertJsonPath('labor_levels.4.is_inspection', true)
            ->assertJsonPath('cash_registers.0.name', 'Caja 01');
    }

    public function test_admin_saves_settings_and_each_change_goes_to_the_audit_log(): void
    {
        $this->as($this->admin, 'PUT', '/api/v1/settings', ['values' => [
            'receipt_footer' => 'Cambios en 15 días',
            'card_payments_enabled' => false,
            'receipt_clauses' => [['title' => 'Única', 'text' => 'Texto']],
        ]])
            ->assertOk()
            ->assertJsonPath('data.receipt_footer.value', 'Cambios en 15 días')
            ->assertJsonPath('data.card_payments_enabled.value', false)
            ->assertJsonPath('data.receipt_clauses.value.0.title', 'Única');

        $this->assertDatabaseHas('audit_logs', ['module' => 'settings', 'action' => 'setting_updated', 'user_id' => $this->admin->id, 'description' => 'Cambió receipt_footer']);

        $this->as($this->admin, 'PUT', '/api/v1/settings', ['values' => ['no_existe' => 1, 'return_days' => 'siete']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['values.no_existe', 'values.return_days']);
    }

    public function test_admin_reads_the_audit_log_with_filters(): void
    {
        $this->as($this->admin, 'PUT', '/api/v1/settings', ['values' => ['receipt_header' => 'Hola']])->assertOk();

        $this->as($this->admin, 'GET', '/api/v1/audit-logs?module=settings')
            ->assertOk()
            ->assertJsonPath('data.0.action', 'setting_updated')
            ->assertJsonPath('data.0.user.id', $this->admin->id)
            ->assertJsonPath('data.0.new_values.receipt_header', 'Hola');

        $this->as($this->admin, 'GET', '/api/v1/audit-logs?module=pos')->assertJsonCount(0, 'data');
        $this->as($this->head, 'GET', '/api/v1/audit-logs')->assertForbidden();
    }

    public function test_head_technician_only_edits_workshop_rules(): void
    {
        $this->as($this->head, 'PUT', '/api/v1/settings', ['values' => ['quote_valid_days' => 10, 'chat_opens_hour' => 10]])
            ->assertOk()
            ->assertJsonPath('data.quote_valid_days.value', 10);

        $this->as($this->head, 'PUT', '/api/v1/settings', ['values' => ['issuer_rfc' => 'AAA010101AAA']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['values.issuer_rfc' => 'Solo el administrador puede cambiar esta configuración.']);

        $this->as(User::factory()->cashier()->create(), 'PUT', '/api/v1/settings', ['values' => ['quote_valid_days' => 1]])->assertForbidden();
    }

    public function test_labor_levels_are_replaced_and_the_inspection_fee_follows(): void
    {
        $levels = LaborLevel::orderBy('sort_order')->get()->map(fn ($l) => $l->only(['id', 'name', 'typical_time', 'examples', 'price', 'is_inspection']))->all();
        $levels[4]['price'] = 350;
        array_shift($levels); // se quita "Adicional"
        $levels[] = ['name' => 'Experto', 'typical_time' => '3 h', 'examples' => 'Cambio de placa', 'price' => 1200];

        $this->as($this->head, 'PUT', '/api/v1/labor-levels', ['levels' => $levels])
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.4.name', 'Experto');

        $this->assertFalse(LaborLevel::find(1)->is_active);
        $this->as($this->head, 'GET', '/api/v1/settings')->assertJsonPath('data.inspection_fee.value', 350);
    }

    public function test_admin_edits_registers_messages_and_quick_replies(): void
    {
        $this->as($this->admin, 'PUT', '/api/v1/cash-registers/1', ['default_opening_amount' => 1500])
            ->assertOk()->assertJsonPath('data.default_opening_amount', '1500.00');

        $this->as($this->admin, 'PUT', '/api/v1/message-templates/ready_for_pickup', ['via_email' => false])
            ->assertOk()->assertJsonPath('data.via_email', false);

        $this->as($this->head, 'PUT', '/api/v1/quick-replies', ['replies' => [['title' => 'Hola', 'body' => 'Hola, ¿en qué te ayudo?']]])
            ->assertOk()->assertJsonCount(1, 'data');

        $this->as($this->head, 'PUT', '/api/v1/message-templates/ready_for_pickup', ['via_email' => true])->assertForbidden();
    }

    public function test_admin_adds_a_cash_register_and_cashiers_can_open_it(): void
    {
        $id = $this->as($this->admin, 'POST', '/api/v1/cash-registers', [
            'name' => 'Caja 02', 'location' => 'Mostrador de accesorios', 'default_opening_amount' => 800,
            'shifts' => 'Matutino · Vespertino', 'terminal' => null,
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Caja 02')
            ->assertJsonPath('data.is_active', true)
            ->json('data.id');

        $this->assertDatabaseHas('audit_logs', ['module' => 'settings', 'action' => 'cash_register_created', 'record_id' => $id]);

        // Aparece para abrir turno y la cajera la abre
        $cashier = User::factory()->cashier()->create();
        $this->as($cashier, 'GET', '/api/v1/cash-registers')->assertOk()->assertJsonFragment(['name' => 'Caja 02']);
        $this->as($cashier, 'POST', '/api/v1/cash-shifts', ['cash_register_id' => $id, 'shift' => 'morning', 'opening_amount' => 800])->assertCreated();
    }

    public function test_a_cash_register_name_cannot_repeat_and_only_the_admin_adds_them(): void
    {
        $this->as($this->admin, 'POST', '/api/v1/cash-registers', ['name' => 'Caja 01', 'default_opening_amount' => 500])
            ->assertUnprocessable()->assertJsonValidationErrors(['name']);

        $this->as($this->admin, 'POST', '/api/v1/cash-registers', ['default_opening_amount' => -1])
            ->assertUnprocessable()->assertJsonValidationErrors(['name', 'default_opening_amount']);

        $this->as(User::factory()->cashier()->create(), 'POST', '/api/v1/cash-registers', ['name' => 'Caja 09', 'default_opening_amount' => 500])
            ->assertForbidden();
    }

    public function test_a_register_with_an_open_shift_cannot_be_deactivated(): void
    {
        $cashier = User::factory()->cashier()->create(['name' => 'Sofía Cajera']);
        $this->as($cashier, 'POST', '/api/v1/cash-shifts', ['cash_register_id' => 1, 'shift' => 'morning', 'opening_amount' => 1000])->assertCreated();

        $this->as($this->admin, 'PUT', '/api/v1/cash-registers/1', ['is_active' => false])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['is_active' => 'La Caja 01 tiene un turno abierto por Sofía Cajera. Debe hacer su corte antes de desactivarla.']);
    }

    public function test_the_session_brings_the_assigned_shift_and_register_and_a_full_day_shift_opens(): void
    {
        $cashier = User::factory()->cashier()->create(['shift' => 'full_day', 'cash_register_id' => 1]);

        $this->as($cashier, 'GET', '/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.shift', 'full_day')
            ->assertJsonPath('data.cash_register.name', 'Caja 01');

        $this->as($cashier, 'POST', '/api/v1/cash-shifts', ['cash_register_id' => 1, 'shift' => 'full_day', 'opening_amount' => 1000])
            ->assertCreated()
            ->assertJsonPath('data.shift', 'full_day');
    }

    public function test_a_deactivated_register_is_hidden_and_cannot_be_opened(): void
    {
        $this->as($this->admin, 'PUT', '/api/v1/cash-registers/1', ['is_active' => false])
            ->assertOk()->assertJsonPath('data.is_active', false);

        $cashier = User::factory()->cashier()->create();
        $this->as($cashier, 'GET', '/api/v1/cash-registers')->assertOk()->assertJsonMissing(['name' => 'Caja 01']);
        $this->as($cashier, 'POST', '/api/v1/cash-shifts', ['cash_register_id' => 1, 'shift' => 'morning', 'opening_amount' => 1000])
            ->assertUnprocessable()->assertJsonValidationErrors(['cash_register_id']);

        // Sigue en la configuración del administrador para volver a activarla
        $this->as($this->admin, 'GET', '/api/v1/settings')->assertJsonPath('cash_registers.0.is_active', false);
        $this->as($this->admin, 'PUT', '/api/v1/cash-registers/1', ['is_active' => true])->assertOk()->assertJsonPath('data.is_active', true);
    }
}
