import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NEGOCIO } from '../../cajera/documentos/documentos.service';
import { PROBABILIDAD, textoMinutos } from '../../compartido/asistente-ia/asistente-ia.service';
import { PortalMarcaComponent } from '../compartido/portal-marca.component';
import { PortalPieComponent } from '../compartido/portal-pie.component';
import { PortalService, PreDiagnostico } from '../portal.service';

const TIPOS = ['Celular', 'Tablet', 'Laptop', 'Computadora', 'Consola', 'Pantalla / TV', 'Audio', 'Otro'];

/** Portal · Pre-diagnóstico con IA: el cliente describe la falla y recibe una orientación sin precios. */
@Component({
  selector: 'app-pre-diagnostico',
  standalone: true,
  imports: [RouterLink, PortalMarcaComponent, PortalPieComponent],
  templateUrl: './pre-diagnostico.component.html',
  styleUrls: ['../portal.css', './pre-diagnostico.component.css'],
})
export class PreDiagnosticoComponent {
  private readonly portal = inject(PortalService);

  protected readonly tipos = TIPOS;
  protected readonly probabilidad = PROBABILIDAD;
  protected readonly textoMinutos = textoMinutos;
  protected readonly telefono = NEGOCIO.telefono.replace(/\s/g, '');
  protected readonly habilitada = this.portal.iaHabilitada;

  protected readonly tipo = signal(TIPOS[0]);
  protected readonly marca = signal('');
  protected readonly modelo = signal('');
  protected readonly sintomas = signal('');
  protected readonly intentado = signal(false);
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly resultado = signal<PreDiagnostico | null>(null);

  protected readonly faltaMarca = computed(() => !this.marca().trim());
  protected readonly faltaSintomas = computed(() => this.sintomas().trim().length < 10);

  /** "Contactar" abre el chat del primer equipo en el taller; si no hay, llama al taller. */
  protected readonly chat = computed(() => {
    const e = this.portal.equipos().find((x) => x.orden);
    return e ? `/portal/chat/${e.folio.replace('#', '')}` : null;
  });

  protected analizar(): void {
    this.intentado.set(true);
    if (this.faltaMarca() || this.faltaSintomas() || this.enviando()) return;
    this.enviando.set(true);
    this.error.set(null);
    this.portal.preDiagnostico({ tipo: this.tipo(), marca: this.marca(), modelo: this.modelo(), sintomas: this.sintomas() }).subscribe((r) => {
      this.enviando.set(false);
      if (r.ok) this.resultado.set(r.datos);
      else this.error.set(r.mensaje);
    });
  }

  protected otraConsulta(): void {
    this.resultado.set(null);
    this.intentado.set(false);
  }
}
