<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Database\Seeder;

/**
 * Crea la cuenta del Super usuario del sistema (solo puede existir una).
 * El correo y la contraseña se leen del .env (SUPERUSER_EMAIL y SUPERUSER_PASSWORD)
 * para que la contraseña nunca quede en el repositorio.
 * Si el Super usuario ya existe no hace nada, así que se puede correr varias veces.
 *
 * php artisan db:seed --class=SuperUsuarioSeeder
 */
class SuperUsuarioSeeder extends Seeder
{
    public function run(AuditService $audit): void
    {
        $role = Role::where('slug', Role::SUPER_ADMIN)->first();
        if (! $role) {
            $this->command?->error('No existe el rol Super usuario. Corre primero: php artisan migrate');

            return;
        }

        if (User::where('role_id', $role->id)->exists()) {
            $this->command?->warn('El Super usuario ya existe; no se creó otro.');

            return;
        }

        $email = mb_strtolower(trim((string) env('SUPERUSER_EMAIL', 'brisa.lunaa05@gmail.com')));
        $password = (string) env('SUPERUSER_PASSWORD', '');
        if ($password === '') {
            $this->command?->error('Falta SUPERUSER_PASSWORD en el .env; no se creó el Super usuario.');

            return;
        }

        $user = User::create([
            'role_id' => $role->id,
            'name' => env('SUPERUSER_NAME', 'Brisa Luna'),
            'username' => env('SUPERUSER_USERNAME', 'brisa'),
            'email' => $email,
            'password' => $password, // el cast del modelo aplica el hash
            'must_change_password' => false,
            'two_factor_enabled' => true,
            'max_discount_pct' => 100,
            'is_active' => true,
        ]);

        $audit->log('users', 'super_user_created', "Alta del Super usuario {$user->username} desde el seeder", null, 'users', $user->id);

        $this->command?->info("Super usuario {$user->username} ({$user->email}) creado.");
    }
}
