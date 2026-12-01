import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { reducirImagen } from '../../../compartido/fotos-orden/fotos-orden.component';
import { MensajesService, RespuestaRapida } from '../mensajes.service';

/** J11.1 / J11.2 / J11.4 · Escribir: respuestas rápidas, compartir estado, foto del avance y el mensaje. */
@Component({
  selector: 'app-redactar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './redactar.component.html',
  styleUrl: './redactar.component.css',
})
export class RedactarComponent {
  protected readonly servicio = inject(MensajesService);

  readonly nombre = input.required<string>();
  readonly puedeCompartir = input(false);
  readonly enviar = output<string>();
  readonly compartir = output<void>();
  /** Foto del avance ya reducida y el texto escrito como pie de foto. */
  readonly foto = output<{ foto: { url: string; nombre: string }; pie: string }>();

  protected readonly texto = signal('');
  protected readonly rapidasAbiertas = signal(false);
  protected readonly cargandoFoto = signal(false);

  /** J11.4 · El jefe elige o toma una foto; se reduce en el navegador antes de enviarla. */
  protected async elegirFoto(entrada: HTMLInputElement): Promise<void> {
    const archivo = entrada.files?.[0];
    entrada.value = '';
    if (!archivo || !archivo.type.startsWith('image/')) return;
    this.cargandoFoto.set(true);
    try {
      const url = await reducirImagen(archivo);
      this.foto.emit({ foto: { url, nombre: archivo.name }, pie: this.texto().trim() });
      this.texto.set('');
    } catch {
      this.servicio.error.set('No se pudo leer la foto. Intenta con otra.');
    } finally {
      this.cargandoFoto.set(false);
    }
  }

  protected mandar(): void {
    const texto = this.texto().trim();
    if (!texto) return;
    this.enviar.emit(texto);
    this.texto.set('');
  }

  protected usarRapida(r: RespuestaRapida): void {
    this.texto.set(r.texto);
    this.rapidasAbiertas.set(false);
  }

  protected alTeclear(evento: KeyboardEvent): void {
    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault();
      this.mandar();
    }
  }
}
