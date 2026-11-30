<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Reportes (C9, AD1, AD2, J10 · permiso reports.view). Se leen de las vistas de la BD
 * para no recorrer todas las ventas en el navegador:
 *  - v_daily_revenue: ingresos y ventas por día.
 *  - v_technician_performance: equipos entregados, ingresos, horas promedio y calificación por técnico.
 */
class ReportController extends Controller
{
    /** Renglones que son cobro de un equipo del taller (entrega o costo extra de garantía). */
    private const REPAIR_TYPES = ['service_order', 'additional_charge'];

    /**
     * GET /reports/daily-revenue?from=&to=
     * Por día: total cobrado (vista v_daily_revenue) separado en mostrador y reparaciones.
     */
    public function dailyRevenue(Request $request): JsonResponse
    {
        $data = $request->validate(['from' => ['nullable', 'date'], 'to' => ['nullable', 'date', 'after_or_equal:from']]);
        $from = $data['from'] ?? now()->subYear()->startOfYear()->toDateString();
        $to = $data['to'] ?? now()->toDateString();

        // Cobros de taller por día (mismas ventas que cuenta la vista)
        $repairs = DB::table('sales as s')
            ->join('sale_items as i', 'i.sale_id', '=', 's.id')
            ->whereIn('s.status', ['paid', 'partially_returned'])
            ->whereIn('i.type', self::REPAIR_TYPES)
            ->groupByRaw('CAST(s.paid_at AS DATE)')
            ->selectRaw('CAST(s.paid_at AS DATE) AS date, SUM(i.subtotal) AS repairs_total, COUNT(DISTINCT s.id) AS repairs_count');

        $rows = DB::table('v_daily_revenue as d')
            ->leftJoinSub($repairs, 'r', 'r.date', '=', 'd.date')
            ->whereBetween('d.date', [$from, $to])
            ->orderBy('d.date')
            ->get(['d.date', 'd.sales', 'd.total', 'r.repairs_total', 'r.repairs_count']);

        return response()->json([
            'from' => $from,
            'to' => $to,
            'data' => $rows->map(function ($r) {
                $repairs = round((float) $r->repairs_total, 2);
                $repairCount = (int) $r->repairs_count;

                return [
                    'date' => (string) $r->date,
                    'counter_sales' => max(0, (int) $r->sales - $repairCount),
                    'counter_total' => round((float) $r->total - $repairs, 2),
                    'repairs_count' => $repairCount,
                    'repairs_total' => $repairs,
                    'total' => round((float) $r->total, 2),
                ];
            }),
        ]);
    }

    /** GET /reports/technicians — vista v_technician_performance */
    public function technicians(): JsonResponse
    {
        return response()->json([
            'data' => DB::table('v_technician_performance')->orderBy('technician')->get()->map(fn ($t) => [
                'technician_id' => $t->technician_id,
                'technician' => $t->technician,
                'delivered_orders' => (int) $t->delivered_orders,
                'revenue' => round((float) $t->revenue, 2),
                'avg_repair_hours' => $t->avg_repair_hours !== null ? (float) $t->avg_repair_hours : null,
                'avg_rating' => $t->avg_rating !== null ? (float) $t->avg_rating : null,
            ]),
        ]);
    }

    /** GET /reports/ratings?from=&to= — P2.11 calificaciones que dejaron los clientes */
    public function ratings(Request $request): JsonResponse
    {
        $data = $request->validate(['from' => ['nullable', 'date'], 'to' => ['nullable', 'date']]);

        $orders = ServiceOrder::with(['customer:id,name,last_name', 'device', 'technician:id,name'])
            ->whereNotNull('rating')
            ->when($data['from'] ?? null, fn ($q, $from) => $q->where('rated_at', '>=', $from))
            ->when($data['to'] ?? null, fn ($q, $to) => $q->where('rated_at', '<', now()->parse($to)->addDay()))
            ->latest('rated_at')
            ->limit(500)
            ->get();

        return response()->json([
            'average' => $orders->count() ? round($orders->avg('rating'), 1) : null,
            'data' => $orders->map(fn (ServiceOrder $o) => [
                'folio' => $o->folio,
                'stars' => (int) $o->rating,
                'tags' => $o->rating_tags ?? [],
                'comment' => $o->rating_comment,
                'rated_at' => $o->rated_at?->toIso8601String(),
                'customer' => trim("{$o->customer?->name} {$o->customer?->last_name}"),
                'device' => trim("{$o->device?->brand} {$o->device?->model}"),
                'technician' => $o->technician?->name,
            ]),
        ]);
    }
}
