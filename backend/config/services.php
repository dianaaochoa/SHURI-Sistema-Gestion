<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'mailgun' => [
        'domain' => env('MAILGUN_DOMAIN'),
        'secret' => env('MAILGUN_SECRET'),
        'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
        'scheme' => 'https',
    ],

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    // IA de Google (Gemini) para el diagnóstico asistido y el borrador de cotización.
    // Sin GEMINI_API_KEY las funciones de IA quedan desactivadas y el resto del sistema sigue igual.
    'gemini' => [
        'key' => env('GEMINI_API_KEY'),
        'model' => env('GEMINI_MODEL', 'gemini-4-hydrogen'),
        'base_url' => env('GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'),
        // Segundos máximos por intento
        'timeout' => (int) env('GEMINI_TIMEOUT', 30),
        // Reintentos ante saturación del servicio (429/5xx) o fallas de conexión
        'retries' => (int) env('GEMINI_RETRIES', 2),
        'retry_sleep_ms' => (int) env('GEMINI_RETRY_SLEEP_MS', 1000),
        // Razonamiento del modelo: "low" responde más rápido y gasta menos tokens
        'thinking_level' => env('GEMINI_THINKING_LEVEL', 'low'),
    ],

];
