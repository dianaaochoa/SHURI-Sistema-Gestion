<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * Se lanza cuando la IA no puede dar una respuesta útil: no está configurada,
 * el servicio está saturado o caído, bloqueó la respuesta o devolvió un JSON inválido.
 * Responde HTTP 503 para que el usuario siga con el flujo manual.
 */
class AiUnavailableException extends RuntimeException
{
    /** La IA no está configurada (falta GEMINI_API_KEY) */
    public const NOT_CONFIGURED = 'not_configured';

    /** El servicio no respondió o respondió con error tras los reintentos */
    public const SERVICE_ERROR = 'service_error';

    /** El modelo bloqueó la respuesta (filtros de seguridad) o no generó nada */
    public const BLOCKED = 'blocked';

    /** La respuesta no es un JSON válido o quedó cortada */
    public const INVALID_RESPONSE = 'invalid_response';

    public function __construct(public readonly string $reason, string $detail = '')
    {
        parent::__construct($detail !== '' ? $detail : "IA no disponible ({$reason}).");
    }

    public function render(): JsonResponse
    {
        $message = $this->reason === self::NOT_CONFIGURED
            ? 'El asistente de IA no está configurado.'
            : 'El asistente de IA no está disponible en este momento. Intenta de nuevo o continúa manualmente.';

        return response()->json([
            'message' => $message,
            'code' => 'AI_UNAVAILABLE',
            'reason' => $this->reason,
        ], 503);
    }
}
