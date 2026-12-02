<?php

namespace Database\Seeders\Pruebas;

use App\Models\Customer;
use App\Models\OrderStatus;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\SecurityQuestions;
use Database\Seeders\CatalogoProductosSeeder;
use Database\Seeders\CatalogSeeder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Datos conocidos para las pruebas end-to-end (Playwright, frontend/e2e).
 * Solo se usa en la base `shuri_e2e`: npm run e2e la crea desde cero en cada corrida.
 *
 * Todas las cuentas usan la contraseña E2E_PASSWORD y la pregunta "primera mascota" con
 * respuesta "firulais". Solo e2e.mfa tiene la verificación en dos pasos activada.
 */
class E2eSeeder extends Seeder
{
    public const PASSWORD = 'Shuri2026!';

    public const CUSTOMER_PASSWORD = 'Cliente2026!';

    public const ANSWER = 'firulais';

    public function run(): void
    {
        $this->call(CatalogSeeder::class);

        $answer = Hash::make(SecurityQuestions::normalize(self::ANSWER));
        $staff = [
            ['e2e.admin', 'Admin Prueba', 1, []],
            ['e2e.jefe', 'Jefa Prueba', 2, []],
            ['e2e.tecnico', 'Técnico Prueba', 3, ['specialty' => 'Celulares']],
            ['e2e.cajera', 'Cajera Prueba', 4, ['cash_register_id' => 1, 'shift' => 'morning', 'max_discount_pct' => 10]],
            ['e2e.mfa', 'Admin Con MFA', 1, ['two_factor_enabled' => true]],
            ['e2e.recupera', 'Cajera Recupera', 4, ['cash_register_id' => 1, 'shift' => 'evening']],
            ['e2e.bloqueo', 'Cajera Bloqueo', 4, ['cash_register_id' => 1]],
        ];

        $users = [];
        foreach ($staff as [$username, $name, $role, $extra]) {
            $users[$username] = User::create($extra + [
                'role_id' => $role,
                'name' => $name,
                'username' => $username,
                'email' => "{$username}@shuri.test",
                'password' => self::PASSWORD,
                'must_change_password' => false,
                'two_factor_enabled' => false,
                'security_question' => 'first_pet',
                'security_answer_hash' => $answer,
                'is_active' => true,
            ]);
        }

        // Clientes del portal: Ana tiene una orden en reparación; Beto, otra que Ana no debe ver
        foreach ([['Ana', 'ana.e2e@shuri.test', 'OS-E2E-00001'], ['Beto', 'beto.e2e@shuri.test', 'OS-E2E-00002']] as [$name, $email, $folio]) {
            $customer = Customer::create([
                'name' => $name,
                'last_name' => 'Prueba',
                'phone' => $name === 'Ana' ? '8711111111' : '8712222222',
                'email' => $email,
                'password' => self::CUSTOMER_PASSWORD,
                'must_change_password' => false,
                'security_question' => 'first_pet',
                'security_answer_hash' => $answer,
                'password_changed_at' => now(),
                'is_active' => true,
            ]);
            $device = $customer->devices()->create(['type' => 'Celular', 'brand' => 'Apple', 'model' => 'iPhone 11', 'color' => 'Negro']);

            ServiceOrder::create([
                'folio' => $folio,
                'customer_id' => $customer->id,
                'device_id' => $device->id,
                'status_id' => OrderStatus::idFor(OrderStatus::IN_REPAIR),
                'reported_issue' => 'Pantalla estrellada.',
                'received_by' => $users['e2e.cajera']->id,
                'technician_id' => $users['e2e.tecnico']->id,
            ]);
        }

        // Productos con existencias para el punto de venta
        $this->call(CatalogoProductosSeeder::class);
    }
}
