<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

/**
 * Lee la tabla `settings` (clave = valor) con valores tipados.
 *
 * Registrado como singleton en AppServiceProvider (patrón Singleton):
 * la tabla se carga una vez por petición y todos los servicios comparten
 * la misma instancia en lugar de consultar la base de datos por cada clave.
 */
class SettingsService
{
    /** @var array<string, mixed>|null */
    private ?array $cache = null;

    public function get(string $key, mixed $default = null): mixed
    {
        $this->cache ??= $this->load();

        return array_key_exists($key, $this->cache) ? $this->cache[$key] : $default;
    }

    public function int(string $key, int $default): int
    {
        return (int) $this->get($key, $default);
    }

    /** Olvida los valores cargados (después de que el administrador edita la configuración). */
    public function refresh(): void
    {
        $this->cache = null;
    }

    /** @return array<string, mixed> */
    private function load(): array
    {
        return DB::table('settings')->get(['key', 'value', 'type'])
            ->mapWithKeys(fn ($row) => [$row->key => $this->cast($row->value, $row->type)])
            ->all();
    }

    private function cast(?string $value, ?string $type): mixed
    {
        return match ($type) {
            'integer' => (int) $value,
            'decimal' => (float) $value,
            'boolean' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            'json' => json_decode((string) $value, true),
            default => $value,
        };
    }

    /**
     * Todas las claves con su tipo y grupo (AD9 / J9 las muestran y editan).
     *
     * @return array<string, array{value: mixed, type: string, group: string, description: ?string}>
     */
    public function all(): array
    {
        return DB::table('settings')->orderBy('group')->orderBy('key')->get()
            ->mapWithKeys(fn ($row) => [$row->key => [
                'value' => $this->cast($row->value, $row->type),
                'type' => $row->type,
                'group' => $row->group,
                'description' => $row->description,
            ]])
            ->all();
    }

    /**
     * Guarda los valores (solo claves que ya existen). Regresa lo que cambió: clave => [antes, después].
     *
     * @param  array<string, mixed>  $values
     * @return array<string, array{0: mixed, 1: mixed}>
     */
    public function save(array $values, ?int $userId): array
    {
        $rows = DB::table('settings')->whereIn('key', array_keys($values))->get()->keyBy('key');
        $changes = [];

        foreach ($values as $key => $value) {
            $row = $rows->get($key);
            if (! $row) {
                continue;
            }

            $stored = match ($row->type) {
                'boolean' => filter_var($value, FILTER_VALIDATE_BOOLEAN) ? '1' : '0',
                'json' => json_encode($value, JSON_UNESCAPED_UNICODE),
                default => (string) $value,
            };

            if ($stored === $row->value) {
                continue;
            }

            DB::table('settings')->where('key', $key)->update(['value' => $stored, 'updated_by' => $userId, 'updated_at' => now()]);
            $changes[$key] = [$this->cast($row->value, $row->type), $this->cast($stored, $row->type)];
        }

        $this->refresh();

        return $changes;
    }
}
