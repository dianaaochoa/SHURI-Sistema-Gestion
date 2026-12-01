<?php

namespace Tests\Feature\Mail;

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

/**
 * El mailer "brevo" envía por la API HTTP de Brevo (Render gratis bloquea los puertos SMTP).
 */
class BrevoTransportTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config([
            'mail.mailers.brevo.key' => 'clave-de-prueba',
            'mail.from.address' => 'taller@example.com',
            'mail.from.name' => 'SHURI',
        ]);
    }

    public function test_sends_the_mail_through_the_brevo_http_api(): void
    {
        Http::fake(['api.brevo.com/*' => Http::response(['messageId' => '<abc@brevo>'], 201)]);

        Mail::mailer('brevo')->html('<p>Tu código es 123456</p>', function ($m) {
            $m->to('cliente@example.com', 'Cliente')->subject('Código de acceso')
                ->attachData('contenido', 'factura.pdf', ['mime' => 'application/pdf']);
        });

        Http::assertSent(function (Request $request) {
            return $request->url() === 'https://api.brevo.com/v3/smtp/email'
                && $request->hasHeader('api-key', 'clave-de-prueba')
                && $request['sender'] === ['email' => 'taller@example.com', 'name' => 'SHURI']
                && $request['to'] === [['email' => 'cliente@example.com', 'name' => 'Cliente']]
                && $request['subject'] === 'Código de acceso'
                && str_contains($request['htmlContent'], '123456')
                && $request['attachment'][0] === ['name' => 'factura.pdf', 'content' => base64_encode('contenido')];
        });
    }

    public function test_a_rejected_mail_raises_an_error(): void
    {
        Http::fake(['api.brevo.com/*' => Http::response(['message' => 'Key not found'], 401)]);

        $this->expectException(TransportException::class);

        Mail::mailer('brevo')->raw('Hola', fn ($m) => $m->to('cliente@example.com')->subject('Prueba'));
    }
}
