<?php

namespace App\Services\Ai;

use App\Models\Device;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/**
 * Busca en el inventario las refacciones de taller que podrían servir para un equipo.
 * Solo esta lista corta se le muestra a la IA: así no puede sugerir piezas que no existen
 * y el prompt no crece con todo el catálogo.
 */
class CompatiblePartsFinder
{
    /** Máximo de piezas que se envían a la IA */
    public const LIMIT = 40;

    /**
     * @return Collection<int, Product>
     */
    public function forDevice(?Device $device): Collection
    {
        return $this->search($device?->brand, $device?->model);
    }

    /**
     * @param  string|null  $brand  marca ("Samsung"); vacía si no se conoce
     * @param  string|null  $model  modelo o descripción libre ("Galaxy A52", "Samsung A52 azul")
     * @return Collection<int, Product>
     */
    public function search(?string $brand, ?string $model): Collection
    {
        $query = Product::query()
            ->where('is_active', true)
            ->where('usable_in_workshop', true)
            ->where('type', 'part');

        $tokens = $this->modelTokens($model);
        $brand = trim((string) $brand);

        if ($tokens !== []) {
            // El modelo manda: "Galaxy A52" busca "A52" en el nombre o en "compatible con"
            $query->where(function (Builder $q) use ($tokens) {
                foreach ($tokens as $token) {
                    $q->orWhere('compatible_with', 'like', "%{$token}%")
                        ->orWhere('name', 'like', "%{$token}%");
                }
            });

            // Con la marca se descartan coincidencias de otra marca ("13" de iPhone 13 vs. Redmi Note 13)
            if ($brand !== '') {
                $query->where(function (Builder $q) use ($brand) {
                    $q->where('brand', $brand)
                        ->orWhere('brand', 'Genérica')
                        ->orWhere('compatible_with', 'like', "%{$brand}%")
                        ->orWhere('name', 'like', "%{$brand}%");
                });
            }
        } elseif ($brand !== '') {
            // Sin modelo útil: todas las refacciones de la marca
            $query->where(function (Builder $q) use ($brand) {
                $q->where('brand', $brand)->orWhere('compatible_with', 'like', "%{$brand}%");
            });
        } else {
            return collect();
        }

        return $query->orderBy('name')->limit(self::LIMIT)
            ->get(['id', 'sku', 'name', 'compatible_with', 'stock', 'sale_price']);
    }

    /**
     * Palabras del modelo que identifican al equipo: las que llevan números ("A52", "13", "G84").
     *
     * @return list<string>
     */
    private function modelTokens(?string $model): array
    {
        preg_match_all('/[\p{L}\p{N}]+/u', (string) $model, $matches);

        return collect($matches[0])
            ->filter(fn (string $t) => mb_strlen($t) >= 2 && preg_match('/\d/', $t))
            ->unique()
            ->take(3)
            ->values()
            ->all();
    }
}
