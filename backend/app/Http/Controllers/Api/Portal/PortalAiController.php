<?php

namespace App\Http\Controllers\Api\Portal;

use App\Http\Controllers\Controller;
use App\Services\Ai\GeminiClient;
use App\Services\Ai\PreDiagnosisService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Pre-diagnóstico con IA en el portal del cliente: orientativo, sin precios ni costos.
 */
class PortalAiController extends Controller
{
    /** GET /portal/ai/status — el portal muestra u oculta el pre-diagnóstico */
    public function status(GeminiClient $gemini): JsonResponse
    {
        return response()->json(['data' => ['enabled' => $gemini->isConfigured()]]);
    }

    /** POST /portal/ai/pre-diagnosis */
    public function preDiagnosis(Request $request, PreDiagnosisService $assistant): JsonResponse
    {
        $data = $request->validate([
            'device_type' => ['required', 'string', 'max:40'],
            'brand' => ['required', 'string', 'max:60'],
            'model' => ['nullable', 'string', 'max:80'],
            'symptoms' => ['required', 'string', 'min:10', 'max:1000'],
        ], [], [
            'device_type' => 'tipo de equipo',
            'brand' => 'marca',
            'model' => 'modelo',
            'symptoms' => 'descripción de la falla',
        ]);

        return response()->json(['data' => $assistant->suggest($request->user(), $data)]);
    }
}
