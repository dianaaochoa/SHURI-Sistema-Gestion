<?php

namespace App\Services\Ai;

use App\Exceptions\AiUnavailableException;
use App\Models\AiSuggestion;
use Illuminate\Support\Str;

/**
 * Ejecuta una consulta a la IA y la deja registrada en ai_suggestions,
 * tanto si responde como si falla (para controlar el costo y los errores).
 */
class AiRecorder
{
    /**
     * @param  string  $type  AiSuggestion::TYPE_*
     * @param  array{service_order_id?: int|null, user_id?: int|null, customer_id?: int|null}  $context
     * @param  array<string, mixed>  $input  datos enviados a la IA (sin datos personales)
     * @param  callable(): GeminiResult  $call
     * @return array{0: GeminiResult, 1: AiSuggestion}
     *
     * @throws AiUnavailableException
     */
    public function run(string $type, array $context, array $input, callable $call): array
    {
        $start = hrtime(true);

        try {
            $result = $call();
        } catch (AiUnavailableException $e) {
            AiSuggestion::create($context + [
                'type' => $type,
                'status' => 'failed',
                'input' => $input,
                'model' => config('services.gemini.model'),
                'duration_ms' => $this->elapsedMs($start),
                'error' => Str::limit($e->reason.': '.$e->getMessage(), 250),
            ]);

            throw $e;
        }

        $record = AiSuggestion::create($context + [
            'type' => $type,
            'status' => 'success',
            'input' => $input,
            'output' => $result->data,
            'model' => $result->model,
            'prompt_tokens' => $result->promptTokens,
            'output_tokens' => $result->outputTokens,
            'duration_ms' => $this->elapsedMs($start),
        ]);

        return [$result, $record];
    }

    private function elapsedMs(int $start): int
    {
        return (int) round((hrtime(true) - $start) / 1_000_000);
    }
}
