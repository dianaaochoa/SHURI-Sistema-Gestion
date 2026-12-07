<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * The path to your application's "home" route.
     *
     * Typically, users are redirected here after authentication.
     *
     * @var string
     */
    public const HOME = '/home';

    /**
     * Define your route model bindings, pattern filters, and other route configuration.
     */
    public function boot(): void
    {
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        // Consultas a la IA: cada una cuesta tokens, así que se limitan por usuario
        RateLimiter::for('ai', function (Request $request) {
            return Limit::perMinute(10)->by('ai:'.($request->user()?->id ?: $request->ip()));
        });

        // Pre-diagnóstico del portal: más estricto, por cliente (por minuto y por día)
        RateLimiter::for('ai-portal', function (Request $request) {
            $key = 'ai-portal:'.($request->user()?->id ?: $request->ip());

            return [
                Limit::perMinute(3)->by($key),
                Limit::perDay(15)->by($key.':dia'),
            ];
        });

        // Protección contra fuerza bruta en los endpoints de acceso: por cuenta y por IP
        RateLimiter::for('login', function (Request $request) {
            $account = mb_strtolower((string) ($request->input('login')
                ?? $request->input('email')
                ?? $request->input('challenge_id')
                ?? $request->input('recovery_id')));

            return [
                Limit::perMinute(5)->by('login:'.$account.'|'.$request->ip()),
                Limit::perMinute(20)->by('login-ip:'.$request->ip()),
            ];
        });

        $this->routes(function () {
            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/api.php'));

            Route::middleware('web')
                ->group(base_path('routes/web.php'));
        });
    }
}
