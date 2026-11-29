<?php

namespace App\Http\Middleware;

use Illuminate\Http\Middleware\TrustProxies as Middleware;
use Illuminate\Http\Request;

class TrustProxies extends Middleware
{
    /**
     * The trusted proxies for this application.
     *
     * @var array<int, string>|string|null
     */
    protected $proxies;

    /**
     * The headers that should be used to detect proxies.
     *
     * @var int
     */
    protected $headers =
        Request::HEADER_X_FORWARDED_FOR |
        Request::HEADER_X_FORWARDED_HOST |
        Request::HEADER_X_FORWARDED_PORT |
        Request::HEADER_X_FORWARDED_PROTO |
        Request::HEADER_X_FORWARDED_AWS_ELB;

    /**
     * En producción la app está detrás del proxy del servicio (Render) que termina el HTTPS:
     * TRUSTED_PROXIES=* hace que Laravel sepa que la petición original fue segura.
     *
     * @return array<int, string>|string|null
     */
    protected function proxies()
    {
        return config('app.trusted_proxies') ?: $this->proxies;
    }
}
