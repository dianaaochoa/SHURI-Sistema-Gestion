<?php

namespace App\Services\Ai;

use App\Exceptions\AiUnavailableException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Sleep;
use JsonException;

/**
 * Cliente mínimo de la API de Gemini (Google AI Studio) que siempre pide salida estructurada:
 * el modelo queda obligado a responder con un JSON que cumple el esquema indicado.
 *
 * La IA solo sugiere: quien llama debe validar lo que regresa (ids, montos) contra la base de datos.
 * La key viaja en la cabecera x-goog-api-key, nunca en la URL, para que no quede en bitácoras.
 */
class GeminiClient
{
    /** Respuestas HTTP que vale la pena reintentar: saturación o falla temporal del servicio */
    private const RETRYABLE_STATUSES = [429, 500, 502, 503, 504];

    public function isConfigured(): bool
    {
        return filled(config('services.gemini.key'));
    }

    /**
     * Genera una respuesta JSON que cumple el esquema.
     *
     * @param  string  $instructions  rol y reglas del modelo (systemInstruction)
     * @param  string  $prompt  datos del caso (síntomas, equipo, catálogos)
     * @param  array<string, mixed>  $schema  responseSchema en el formato de Gemini (type OBJECT, properties, required...)
     *
     * @throws AiUnavailableException si no hay key, el servicio falla, bloquea la respuesta o el JSON es inválido
     */
    public function generateJson(string $instructions, string $prompt, array $schema): GeminiResult
    {
        if (! $this->isConfigured()) {
            throw new AiUnavailableException(AiUnavailableException::NOT_CONFIGURED);
        }

        $model = (string) config('services.gemini.model');

        $generationConfig = [
            'responseMimeType' => 'application/json',
            'responseSchema' => $schema,
        ];
        if ($level = config('services.gemini.thinking_level')) {
            $generationConfig['thinkingConfig'] = ['thinkingLevel' => $level];
        }

        $response = $this->send($model, [
            'systemInstruction' => ['parts' => [['text' => $instructions]]],
            'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
            'generationConfig' => $generationConfig,
        ]);

        return $this->parse($response, $model);
    }

    /**
     * Envía la petición y reintenta con espera creciente ante 429/5xx o fallas de conexión.
     *
     * @param  array<string, mixed>  $payload
     */
    private function send(string $model, array $payload): Response
    {
        $url = rtrim((string) config('services.gemini.base_url'), '/')."/models/{$model}:generateContent";
        $attempts = 1 + max(0, (int) config('services.gemini.retries'));
        $sleepMs = max(0, (int) config('services.gemini.retry_sleep_ms'));

        for ($attempt = 1; ; $attempt++) {
            try {
                $response = Http::withHeaders(['x-goog-api-key' => (string) config('services.gemini.key')])
                    ->acceptJson()
                    ->timeout((int) config('services.gemini.timeout'))
                    ->post($url, $payload);

                if ($response->successful()) {
                    return $response;
                }

                $retryable = in_array($response->status(), self::RETRYABLE_STATUSES, true);
                $error = "HTTP {$response->status()}: ".$response->json('error.message', '');
            } catch (ConnectionException $e) {
                $retryable = true;
                $error = 'Conexión: '.$e->getMessage();
            }

            if (! $retryable || $attempt >= $attempts) {
                Log::warning('Gemini no respondió', ['model' => $model, 'attempts' => $attempt, 'error' => $error]);

                throw new AiUnavailableException(AiUnavailableException::SERVICE_ERROR, $error);
            }

            // Espera creciente: 1 s, 2 s, 3 s...
            if ($sleepMs > 0) {
                Sleep::for($sleepMs * $attempt)->milliseconds();
            }
        }
    }

    /**
     * Extrae el JSON generado y el consumo de tokens.
     */
    private function parse(Response $response, string $model): GeminiResult
    {
        if ($blocked = $response->json('promptFeedback.blockReason')) {
            throw new AiUnavailableException(AiUnavailableException::BLOCKED, "Petición bloqueada: {$blocked}");
        }

        $candidate = $response->json('candidates.0');
        if (! is_array($candidate)) {
            throw new AiUnavailableException(AiUnavailableException::BLOCKED, 'Gemini no generó ninguna respuesta.');
        }

        $finish = $candidate['finishReason'] ?? 'STOP';
        if ($finish === 'MAX_TOKENS') {
            throw new AiUnavailableException(AiUnavailableException::INVALID_RESPONSE, 'La respuesta quedó cortada (MAX_TOKENS).');
        }
        if ($finish !== 'STOP') {
            throw new AiUnavailableException(AiUnavailableException::BLOCKED, "Respuesta detenida: {$finish}");
        }

        // Une las partes de texto; las partes de razonamiento interno (thought) se descartan
        $text = collect($candidate['content']['parts'] ?? [])
            ->reject(fn ($part) => ($part['thought'] ?? false) === true)
            ->pluck('text')
            ->filter(fn ($t) => is_string($t))
            ->implode('');

        try {
            $data = json_decode($text, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new AiUnavailableException(AiUnavailableException::INVALID_RESPONSE, 'Gemini devolvió un JSON inválido.');
        }
        if (! is_array($data)) {
            throw new AiUnavailableException(AiUnavailableException::INVALID_RESPONSE, 'Gemini no devolvió un objeto JSON.');
        }

        $usage = $response->json('usageMetadata', []);

        return new GeminiResult(
            data: $data,
            model: (string) ($response->json('modelVersion') ?: $model),
            promptTokens: (int) ($usage['promptTokenCount'] ?? 0),
            // El razonamiento también se cobra como salida
            outputTokens: (int) ($usage['candidatesTokenCount'] ?? 0) + (int) ($usage['thoughtsTokenCount'] ?? 0),
        );
    }
}
