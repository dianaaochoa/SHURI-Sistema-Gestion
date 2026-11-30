<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

/**
 * Envía los correos por la API HTTP de Brevo (https://api.brevo.com/v3/smtp/email).
 *
 * Se usa en producción porque el plan gratuito de Render bloquea la salida por los
 * puertos SMTP (25, 465 y 587); la API va por HTTPS (443), que sí está abierto.
 * Se activa con MAIL_MAILER=brevo y BREVO_API_KEY en las variables de entorno.
 */
class BrevoApiTransport extends AbstractTransport
{
    private const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

    public function __construct(private readonly string $apiKey)
    {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());
        $envelope = $message->getEnvelope();

        $payload = [
            'sender' => $this->address($envelope->getSender()),
            'to' => array_map(fn (Address $a) => $this->address($a), $email->getTo() ?: $envelope->getRecipients()),
            'subject' => (string) $email->getSubject(),
        ];

        if ($cc = $email->getCc()) {
            $payload['cc'] = array_map(fn (Address $a) => $this->address($a), $cc);
        }
        if ($bcc = $email->getBcc()) {
            $payload['bcc'] = array_map(fn (Address $a) => $this->address($a), $bcc);
        }
        if ($replyTo = $email->getReplyTo()) {
            $payload['replyTo'] = $this->address($replyTo[0]);
        }
        if ($html = $email->getHtmlBody()) {
            $payload['htmlContent'] = (string) $html;
        }
        if ($text = $email->getTextBody()) {
            $payload['textContent'] = (string) $text;
        }

        // Adjuntos (ej. PDF y XML de la factura) en base64
        $attachments = [];
        foreach ($email->getAttachments() as $part) {
            $attachments[] = [
                'name' => $part->getFilename() ?? 'adjunto',
                'content' => base64_encode($part->getBody()),
            ];
        }
        if ($attachments) {
            $payload['attachment'] = $attachments;
        }

        $response = Http::withHeaders(['api-key' => $this->apiKey, 'accept' => 'application/json'])
            ->timeout(15)
            ->post(self::ENDPOINT, $payload);

        if ($response->failed()) {
            throw new TransportException('Brevo rechazó el correo ('.$response->status().'): '.$response->body());
        }

        // Brevo devuelve el id del mensaje; queda en el registro del envío
        if ($id = $response->json('messageId')) {
            $message->setMessageId($id);
        }
    }

    /** @return array{email: string, name?: string} */
    private function address(Address $address): array
    {
        return array_filter(['email' => $address->getAddress(), 'name' => $address->getName()]);
    }

    public function __toString(): string
    {
        return 'brevo+api://api.brevo.com';
    }
}
