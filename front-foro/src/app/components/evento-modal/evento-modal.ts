
import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { EventoResponse } from '../../interfaces/evento-response';
import { EventoCrearRequest } from '../../interfaces/evento-crear-request';
import { EventoModificarRequest } from '../../interfaces/evento-modificar-request';


import { EventoService } from '../../services/evento.service';
import { RegionesResponse } from '../../interfaces/regiones-response';
import { RegionEnum } from '../../enums/region-enum';

@Component({
  selector: 'app-evento-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './evento-modal.html',
})
export class EventoModal {

  private readonly fb = inject(FormBuilder);
  private readonly eventoService = inject(EventoService);

  readonly evento = input<EventoResponse | null>(null);

  readonly guardado = output<void>();
  readonly cancelado = output<void>();

  readonly regiones = signal<RegionesResponse[]>([]);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group({
    titulo: ['', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(150)
    ]],
    fechaInicioEvento: ['', [
      Validators.required,
      this.validarFechaFutura.bind(this)
    ]],
    fechaTerminoEvento: ['', [
      Validators.required,
      this.validarFechaFutura.bind(this)
    ]],
    ubicacion: ['', [
      Validators.required,
      Validators.maxLength(500)
    ]],
    region: this.fb.control<RegionEnum | ''>('', Validators.required),
    isActive: [true]
  });

  constructor() {
    this.cargarRegiones();

    effect(() => {
      const evento = this.evento();

      if (evento) {
        this.form.patchValue({
          titulo: evento.titulo,
          fechaInicioEvento: evento.fechaInicioEvento.substring(0, 16),
          fechaTerminoEvento: evento.fechaTerminoEvento.substring(0, 16),
          ubicacion: evento.ubicacion,
          region: evento.region,
          isActive: evento.isActive
        });
      } else {
        this.form.reset({
          titulo: '',
          fechaInicioEvento: '',
          fechaTerminoEvento: '',
          ubicacion: '',
          region: '',
          isActive: true
        });
      }

      this.error.set(null);
    });
  }

  cargarRegiones(): void {
    this.eventoService.obtenerRegiones().subscribe({
      next: (regiones) => this.regiones.set(regiones),
      error: () => this.error.set('No se pudieron cargar las regiones.')
    });
  }

  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  private validarFechaFutura(control: { value: string }) {
    if (!control.value) {
      return null;
    }

    const fecha = new Date(control.value);
    const ahora = new Date();

    return fecha.getTime() >= ahora.getTime()
      ? null
      : { fechaPasada: true };
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();

    if (valores.fechaTerminoEvento! < valores.fechaInicioEvento!) {
      this.form.controls.fechaTerminoEvento.setErrors({
        fechaAnterior: true
      });
      this.form.controls.fechaTerminoEvento.markAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set(null);

    const evento = this.evento();

    if (evento) {
      const datos: EventoModificarRequest = {
        eventoId: evento.id,
        titulo: valores.titulo!.trim(),
        fechaInicioEvento: valores.fechaInicioEvento!,
        fechaTerminoEvento: valores.fechaTerminoEvento!,
        ubicacion: valores.ubicacion!.trim(),
        region: valores.region as RegionEnum,
        isActive: valores.isActive!
      };

      this.modificarEvento(datos);

    } else {
      const datos: EventoCrearRequest = {
        titulo: valores.titulo!.trim(),
        fechaInicioEvento: valores.fechaInicioEvento!,
        fechaTerminoEvento: valores.fechaTerminoEvento!,
        ubicacion: valores.ubicacion!.trim(),
        region: valores.region as RegionEnum
      };

      this.crearEvento(datos);
    }
  }

  private crearEvento(datos: EventoCrearRequest): void {
    this.eventoService.crear(datos).subscribe({
      next: () => this.finalizarGuardado(),
      error: (e: HttpErrorResponse) => this.manejarError(e)
    });
  }

  private modificarEvento(datos: EventoModificarRequest): void {
    this.eventoService.modificar(datos).subscribe({
      next: () => this.finalizarGuardado(),
      error: (e: HttpErrorResponse) => this.manejarError(e)
    });
  }

  private finalizarGuardado(): void {
    this.guardando.set(false);
    this.guardado.emit();
  }

  private manejarError(e: HttpErrorResponse): void {
    this.guardando.set(false);

    this.error.set(
      e.status === 0
        ? 'No se pudo conectar con el servidor.'
        : e.status === 403
          ? 'No tienes permiso para realizar esta operación.'
          : e.error?.errores?.join(' ')
            ?? e.error?.mensaje
            ?? 'No se pudo guardar el evento.'
    );
  }
}
