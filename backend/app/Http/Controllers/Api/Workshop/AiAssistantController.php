<?php

namespace App\Http\Controllers\Api\Workshop;

use App\Http\Controllers\Controller;
use App\Services\Ai\DiagnosisAssistantService;
use App\Services\Ai\GeminiClient;
use App\Services\Workshop\WorkbenchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Asistente de IA del taller: diagnóstico asistido para el técnico.
 * La IA solo sugiere; nada se guarda en la orden hasta que el técnico registra su diagnóstico.
 */
class AiAssistantController extends Controller
{
    /** GET /ai/status — el frontend muestra u oculta los botones de IA */
    public function status(GeminiClient $gemini): JsonResponse
    {
        return response()->json(['data' => ['enabled' => $gemini->isConfigured()]]);
    }

    /** POST /my/orders/{folio}/ai-diagnosis — sugerencia de fallas, piezas, mano de obra y tiempo */
    public function diagnosis(Request $request, string $folio, WorkbenchService $workbench, DiagnosisAssistantService $assistant): JsonResponse
    {
        $data = $request->validate([
            'symptoms' => ['nullable', 'string', 'max:1000'],
            'findings' => ['nullable', 'string', 'max:1000'],
        ], [], ['symptoms' => 'síntomas', 'findings' => 'hallazgos']);

        $order = $workbench->findMine($request->user(), $folio);
        if (! $order) {
            return response()->json(['message' => "No tienes asignada la orden {$folio}.", 'code' => 'NOT_FOUND'], 404);
        }

        return response()->json([
            'data' => $assistant->suggest($order, $request->user(), $data['symptoms'] ?? null, $data['findings'] ?? null),
        ]);
    }
}
