<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Tabla: ai_suggestions — bitácora de cada consulta a la IA (entrada, respuesta, modelo y tokens).
 */
class AiSuggestion extends Model
{
    protected $table = 'ai_suggestions';

    const UPDATED_AT = null;

    public const TYPE_DIAGNOSIS = 'diagnosis';

    public const TYPE_QUOTE_DRAFT = 'quote_draft';

    public const TYPE_PRE_DIAGNOSIS = 'pre_diagnosis';

    protected $fillable = [
        'type',
        'service_order_id',
        'user_id',
        'customer_id',
        'status',
        'input',
        'output',
        'model',
        'prompt_tokens',
        'output_tokens',
        'duration_ms',
        'error',
    ];

    protected $casts = [
        'input' => 'array',
        'output' => 'array',
    ];

    public function serviceOrder(): BelongsTo
    {
        return $this->belongsTo(ServiceOrder::class, 'service_order_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'customer_id');
    }
}
