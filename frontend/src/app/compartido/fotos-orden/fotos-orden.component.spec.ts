import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrdenesService } from '../../cajera/ordenes/ordenes.service';
import { FotoOrden, FotosOrdenComponent } from './fotos-orden.component';

const foto = (id: string): FotoOrden => ({ id, url: `data:image/jpeg;base64,${btoa(id)}`, nombre: `${id}.jpg`, fecha: '2026-11-30T10:00:00-06:00', por: 'Sofía' });

/** Componente de fotos de la orden (recepción, banco del técnico, cotización del jefe). */
describe('FotosOrdenComponent', () => {
  let fixture: ComponentFixture<FotosOrdenComponent>;
  const subiendo = signal(false);
  const aviso = signal<string | null>(null);

  beforeEach(async () => {
    subiendo.set(false);
    aviso.set(null);
    await TestBed.configureTestingModule({
      imports: [FotosOrdenComponent],
      // Solo se usan las señales de envío al servidor: no hace falta el servicio completo
      providers: [{ provide: OrdenesService, useValue: { subiendoFotos: subiendo, avisoFotos: aviso } }],
    }).compileComponents();
    fixture = TestBed.createComponent(FotosOrdenComponent);
  });

  const texto = () => (fixture.nativeElement as HTMLElement).textContent ?? '';
  const todos = (selector: string) => (fixture.nativeElement as HTMLElement).querySelectorAll(selector);

  it('muestra una miniatura por foto', () => {
    fixture.componentRef.setInput('fotos', [foto('a'), foto('b')]);
    fixture.detectChanges();
    expect(todos('.foto img').length).toBe(2);
  });

  it('sin fotos y en solo lectura muestra el texto de vacío (no recuadros de relleno)', () => {
    fixture.componentRef.setInput('vacio', 'El técnico no subió fotos del diagnóstico.');
    fixture.detectChanges();
    expect(todos('.foto').length).toBe(0);
    expect(texto()).toContain('El técnico no subió fotos del diagnóstico.');
  });

  it('editable: permite agregar hasta el máximo y quitar cada foto', () => {
    fixture.componentRef.setInput('editable', true);
    fixture.componentRef.setInput('maximo', 2);
    fixture.componentRef.setInput('fotos', [foto('a')]);
    fixture.detectChanges();
    expect(todos('input[type="file"]').length).toBe(1);
    expect(texto()).toContain('1 de 2');

    fixture.componentRef.setInput('fotos', [foto('a'), foto('b')]);
    fixture.detectChanges();
    expect(todos('input[type="file"]').length).toBe(0);
  });

  it('avisa al quitar una foto con su id', () => {
    fixture.componentRef.setInput('editable', true);
    fixture.componentRef.setInput('fotos', [foto('a')]);
    fixture.detectChanges();
    let quitada = '';
    fixture.componentInstance.quitada.subscribe((id) => (quitada = id));
    (todos('.foto__quitar')[0] as HTMLButtonElement).click();
    expect(quitada).toBe('a');
  });

  it('muestra "Guardando fotos…" mientras se suben y el motivo si no se guardaron', () => {
    fixture.componentRef.setInput('editable', true);
    subiendo.set(true);
    fixture.detectChanges();
    expect(texto()).toContain('Guardando fotos…');

    subiendo.set(false);
    aviso.set('No se guardaron las fotos: La foto debe ser una imagen.');
    fixture.detectChanges();
    expect(texto()).toContain('No se guardaron las fotos: La foto debe ser una imagen.');
    expect(todos('.nota--error').length).toBe(1);
  });

  it('abre la foto en grande al tocarla', () => {
    fixture.componentRef.setInput('fotos', [foto('a')]);
    fixture.detectChanges();
    (todos('.foto__ver')[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(todos('.visor').length).toBe(1);
    expect(texto()).toContain('Sofía');
  });
});
