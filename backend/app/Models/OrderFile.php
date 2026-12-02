<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Tabla: order_files (original en español: orden_archivos)
 * Fotos de la orden: recepción (intake), evidencias del técnico (evidence, con su etapa en `stage`)
 * y revisión de garantía (warranty). La imagen va en `content`; nunca se manda en los listados.
 */
class OrderFile extends Model
{
    protected $table = 'order_files';

    const UPDATED_AT = null;

    /** Columnas para listar fotos sin traer la imagen. */
    public const LIST_COLUMNS = ['id', 'service_order_id', 'warranty_id', 'user_id', 'type', 'stage', 'original_name', 'mime_type', 'size_bytes', 'created_at'];

    /** Etapas de las fotos del técnico. */
    public const STAGES = ['diagnosis', 'repair', 'additional_damage', 'exit', 'not_repaired', 'return', 'warranty'];

    protected $fillable = [
        'service_order_id',
        'quote_id',
        'warranty_id',
        'user_id',
        'type',
        'stage',
        'path',
        'original_name',
        'mime_type',
        'size_bytes',
        'content',
        'visible_to_customer',
    ];

    /** La imagen no sale en toArray/JSON. */
    protected $hidden = ['content'];

    protected $casts = [
        'visible_to_customer' => 'boolean',
    ];

    public function warranty(): BelongsTo
    {
        return $this->belongsTo(Warranty::class, 'warranty_id');
    }

    public function serviceOrder(): BelongsTo
    {
        return $this->belongsTo(ServiceOrder::class, 'service_order_id');
    }

    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class, 'quote_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
