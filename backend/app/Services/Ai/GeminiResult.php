<?php

namespace App\Services\Ai;

/**
 * Respuesta ya interpretada de Gemini: el JSON generado y los datos de consumo
 * (modelo y tokens) para la bitácora de uso de la IA.
 */
final class GeminiResult
{
    /**
     * @param  array<string, mixed>  $data  JSON generado por el modelo, ya decodificado
     */
    public function __construct(
        public readonly array $data,
        public readonly string $model,
        public readonly int $promptTokens,
        public readonly int $outputTokens,
    ) {}
}
