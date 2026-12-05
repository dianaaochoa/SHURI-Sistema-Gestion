<?php

namespace Tests\Feature\Ai;

use App\Exceptions\AiUnavailableException;
use App\Services\Ai\GeminiClient;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;
use Tests\TestCase;

/**
 * El cliente de Gemini pide salida JSON estructurada, reintenta ante saturación
 * y convierte cualquier falla en AiUnavailableException (HTTP 503).
 */
class GeminiClientTest extends TestCase
{
    private const URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-prueba:generateContent';

    private const SCHEMA = [
        'type' => 'OBJECT',
        'properties' => ['color' => ['type' => 'STRING']],
        'required' => ['color'],
    ];

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.gemini.key' => 'clave-de-prueba',
            'services.gemini.model' => 'gemini-prueba',
            'services.gemini.base_url' => 'https://generativelanguage.googleapis.com/v1beta',
            'services.gemini.retries' => 2,
            'services.gemini.retry_sleep_ms' => 1000,
            'services.gemini.thinking_level' => 'low',
        ]);
        Http::preventStrayRequests();
        Sleep::fake();
    }

    /** Respuesta típica de generateContent con el texto indicado */
    private function geminiResponse(string $text, string $finish = 'STOP', array $extraParts = []): array
    {
        return [
            'candidates' => [[
                'content' => ['role' => 'model', 'parts' => [...$extraParts, ['text' => $text, 'thoughtSignature' => 'abc']]],
                'finishReason' => $finish,
            ]],
            'usageMetadata' => ['promptTokenCount' => 120, 'candidatesTokenCount' => 30, 'thoughtsTokenCount' => 50],
            'modelVersion' => 'gemini-prueba-001',
        ];
    }

    public function test_sends_structured_request_and_returns_decoded_json(): void
    {
        Http::fake([self::URL => Http::response($this->geminiResponse('{"color": "azul"}'))]);

        $result = app(GeminiClient::class)->generateJson('Eres un asistente.', 'Di un color.', self::SCHEMA);

        $this->assertSame(['color' => 'azul'], $result->data);
        $this->assertSame('gemini-prueba-001', $result->model);
        $this->assertSame(120, $result->promptTokens);
        $this->assertSame(80, $result->outputTokens);

        Http::assertSent(function (Request $request) {
            return $request->url() === self::URL
                && $request->hasHeader('x-goog-api-key', 'clave-de-prueba')
                && ! str_contains($request->url(), 'key=')
                && $request['systemInstruction']['parts'][0]['text'] === 'Eres un asistente.'
                && $request['contents'][0]['parts'][0]['text'] === 'Di un color.'
                && $request['generationConfig']['responseMimeType'] === 'application/json'
                && $request['generationConfig']['responseSchema'] === self::SCHEMA
                && $request['generationConfig']['thinkingConfig'] === ['thinkingLevel' => 'low'];
        });
    }

    public function test_ignores_thought_parts(): void
    {
        Http::fake([self::URL => Http::response($this->geminiResponse(
            '{"color": "rojo"}',
            extraParts: [['text' => 'Estoy pensando...', 'thought' => true]],
        ))]);

        $result = app(GeminiClient::class)->generateJson('x', 'y', self::SCHEMA);

        $this->assertSame(['color' => 'rojo'], $result->data);
    }

    public function test_retries_when_the_service_is_overloaded(): void
    {
        Http::fake([self::URL => Http::sequence()
            ->push(['error' => ['code' => 503, 'message' => 'high demand']], 503)
            ->push(['error' => ['code' => 429, 'message' => 'quota']], 429)
            ->push($this->geminiResponse('{"color": "verde"}')),
        ]);

        $result = app(GeminiClient::class)->generateJson('x', 'y', self::SCHEMA);

        $this->assertSame(['color' => 'verde'], $result->data);
        Http::assertSentCount(3);
        // Espera creciente entre intentos: 1 s y 2 s
        Sleep::assertSequence([Sleep::for(1000)->milliseconds(), Sleep::for(2000)->milliseconds()]);
    }

    public function test_fails_after_exhausting_retries(): void
    {
        Http::fake([self::URL => Http::response(['error' => ['message' => 'high demand']], 503)]);

        $this->assertAiUnavailable(AiUnavailableException::SERVICE_ERROR);
        Http::assertSentCount(3);
    }

    public function test_does_not_retry_client_errors(): void
    {
        Http::fake([self::URL => Http::response(['error' => ['message' => 'API key not valid']], 400)]);

        $this->assertAiUnavailable(AiUnavailableException::SERVICE_ERROR);
        Http::assertSentCount(1);
    }

    public function test_retries_connection_failures(): void
    {
        // Primer intento: se agota el tiempo de conexión; segundo intento: responde bien
        $calls = 0;
        Http::fake(function () use (&$calls) {
            if (++$calls === 1) {
                throw new ConnectionException('cURL error 28: Operation timed out');
            }

            return Http::response($this->geminiResponse('{"color": "gris"}'));
        });

        $result = app(GeminiClient::class)->generateJson('x', 'y', self::SCHEMA);

        $this->assertSame(['color' => 'gris'], $result->data);
        $this->assertSame(2, $calls);
    }

    public function test_rejects_invalid_json(): void
    {
        Http::fake([self::URL => Http::response($this->geminiResponse('esto no es json'))]);

        $this->assertAiUnavailable(AiUnavailableException::INVALID_RESPONSE);
    }

    public function test_rejects_truncated_response(): void
    {
        Http::fake([self::URL => Http::response($this->geminiResponse('{"color": "az', 'MAX_TOKENS'))]);

        $this->assertAiUnavailable(AiUnavailableException::INVALID_RESPONSE);
    }

    public function test_reports_blocked_responses(): void
    {
        Http::fake([self::URL => Http::response(['promptFeedback' => ['blockReason' => 'SAFETY']])]);

        $this->assertAiUnavailable(AiUnavailableException::BLOCKED);
    }

    public function test_reports_safety_stop(): void
    {
        Http::fake([self::URL => Http::response($this->geminiResponse('', 'SAFETY'))]);

        $this->assertAiUnavailable(AiUnavailableException::BLOCKED);
    }

    public function test_without_key_does_not_call_the_api(): void
    {
        config(['services.gemini.key' => null]);
        Http::fake();

        $this->assertFalse(app(GeminiClient::class)->isConfigured());
        $this->assertAiUnavailable(AiUnavailableException::NOT_CONFIGURED);
        Http::assertNothingSent();
    }

    public function test_exception_renders_503_without_internal_details(): void
    {
        $response = (new AiUnavailableException(AiUnavailableException::SERVICE_ERROR, 'HTTP 500: detalle interno'))->render();

        $this->assertSame(503, $response->getStatusCode());
        $this->assertSame('AI_UNAVAILABLE', $response->getData(true)['code']);
        $this->assertSame('service_error', $response->getData(true)['reason']);
        $this->assertStringNotContainsString('detalle interno', $response->getContent());
    }

    private function assertAiUnavailable(string $reason): void
    {
        try {
            app(GeminiClient::class)->generateJson('x', 'y', self::SCHEMA);
            $this->fail('Se esperaba AiUnavailableException');
        } catch (AiUnavailableException $e) {
            $this->assertSame($reason, $e->reason);
        }
    }
}
