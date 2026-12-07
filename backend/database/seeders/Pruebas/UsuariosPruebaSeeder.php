<?php

namespace Database\Seeders\Pruebas;

use App\Models\User;
use App\Support\SecurityQuestions;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Usuarios de prueba para que el equipo pruebe el sistema: uno por rol (sin el Super usuario).
 * Entran solo con usuario y contraseña: se apaga el código de verificación por correo (MFA),
 * no se les pide cambiar la contraseña y ya tienen su pregunta de seguridad.
 *
 * Se puede correr varias veces: si el usuario ya existe, se le restablecen la contraseña y los datos.
 *
 * php artisan db:seed --class="Database\Seeders\Pruebas\UsuariosPruebaSeeder"
 */
class UsuariosPruebaSeeder extends Seeder
{
    /** Contraseña de todas las cuentas de prueba (también es su clave de autorización de descuentos). */
    public const PASSWORD = 'Prueba2026!';

    /** Respuesta a la pregunta de seguridad "¿Cómo se llamaba tu primera mascota?". */
    public const ANSWER = 'firulais';

    /** [usuario, nombre, rol, datos extra] — roles: 1 admin, 2 jefe de técnicos, 3 técnico, 4 cajera */
    private const USUARIOS = [
        ['admin', 'Administrador Prueba', 1, ['max_discount_pct' => 100, 'shift' => 'full_day']],
        ['jefe', 'Jefe de Técnicos Prueba', 2, ['max_discount_pct' => 20, 'shift' => 'full_day']],
        ['tecnico', 'Técnico Prueba', 3, ['specialty' => 'Celulares, tablets y laptops', 'shift' => 'morning']],
        ['cajera', 'Cajera Prueba', 4, ['cash_register_id' => 1, 'max_discount_pct' => 10, 'shift' => 'morning']],
    ];

    public function run(): void
    {
        // Solo usuario y contraseña: sin código de verificación por correo para nadie
        DB::table('settings')->where('key', 'staff_mfa_enabled')->update(['value' => '0', 'updated_at' => now()]);

        $answer = Hash::make(SecurityQuestions::normalize(self::ANSWER));

        foreach (self::USUARIOS as [$username, $name, $role, $extra]) {
            User::updateOrCreate(['username' => $username], $extra + [
                'role_id' => $role,
                'name' => $name,
                'email' => "{$username}@shuri.test",
                'password' => self::PASSWORD,
                'authorization_code' => in_array($role, [1, 2], true) ? self::PASSWORD : null,
                'must_change_password' => false,
                'two_factor_enabled' => false,
                'security_question' => 'first_pet',
                'security_answer_hash' => $answer,
                'failed_attempts' => 0,
                'locked_until' => null,
                'is_active' => true,
            ]);
        }

        $this->command?->info('Usuarios de prueba listos: admin, jefe, tecnico y cajera · contraseña '.self::PASSWORD);
    }
}
