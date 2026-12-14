import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { EventoService } from '../../services/evento.service';
import { EventoResponse } from '../../interfaces/evento-response';
import { ROLES } from '../../interfaces/roles';
import { Accion , ACCIONES_EVENTO} from '../../interfaces/accion';

import { EventoCard } from '../../components/evento-card/evento-card';
import { EventoModal } from '../../components/evento-modal/evento-modal';


@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [EventoCard, EventoModal],
  templateUrl: './eventos.html',
})
export class Eventos {

  private readonly auth = inject(AuthService);
  private readonly eventoService = inject(EventoService);

  private readonly tamanio = 6;
  private paginaActual = 0;
  private suscripcion?: Subscription;

  readonly eventos = signal<EventoResponse[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly hayMas = signal(false);

  readonly mostrarModal = signal(false);
  readonly eventoSeleccionado = signal<EventoResponse | null>(null);

  readonly puedeGestionar = computed(() =>
    this.auth.isLoggedIn() &&
    this.auth.hasAnyRole(ROLES.ADMIN, ROLES.MODERADOR)
  );

  readonly acciones = computed<Accion[]>(() => {
    if (!this.puedeGestionar()) return [];

    return [
      { id: ACCIONES_EVENTO.MODIFICAR,  titulo: 'Modificar',  icono: 'bi bi-pencil', clase: 'btn-outline-primary' },
      { id: ACCIONES_EVENTO.DESACTIVAR, titulo: 'Desactivar', icono: 'bi bi-ban',    clase: 'btn-outline-danger' },
      { id: ACCIONES_EVENTO.ELIMINAR,   titulo: 'Eliminar',   icono: 'bi bi-trash',  clase: 'btn-danger' },
    ];
  });

  constructor() {
    this.cargarEventos();
  }

  cargarEventos(): void {
    this.eventos.set([]);
    this.paginaActual = 0;
    this.hayMas.set(false);
    this.cargarPagina(0, true);
  }

  cargarMas(): void {
    if (this.cargando() || !this.hayMas()) return;
    this.cargarPagina(this.paginaActual + 1, false);
  }

  private cargarPagina(pagina: number, reemplazar: boolean): void {
    this.suscripcion?.unsubscribe();

    this.cargando.set(true);
    this.error.set(null);

    const peticion = this.puedeGestionar()
      ? this.eventoService.obtenerTodos(pagina, this.tamanio)
      : this.eventoService.obtenerTodosActivos(pagina, this.tamanio);

    this.suscripcion = peticion.subscribe({
      next: (respuesta) => {
        this.eventos.update(actuales =>
          reemplazar ? respuesta.contenido : [...actuales, ...respuesta.contenido]
        );
        this.paginaActual = respuesta.paginaActual;
        this.hayMas.set(respuesta.paginaActual + 1 < respuesta.totalPaginas);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los eventos.');
        this.cargando.set(false);
      }
    });
  }

  ejecutarAccion({ accionId, fila }: { accionId: string; fila: EventoResponse }): void {
    switch (accionId) {
      case ACCIONES_EVENTO.MODIFICAR:
        this.abrirModificar(fila);
        break;

      case ACCIONES_EVENTO.DESACTIVAR:
        this.confirmarYEjecutar(
          `¿Desactivar el evento "${fila.titulo}"?`,
          () => this.eventoService.borrarLogico(fila.id)
        );
        break;

      case ACCIONES_EVENTO.ELIMINAR:
        this.confirmarYEjecutar(
          `¿Eliminar definitivamente el evento "${fila.titulo}"? No se puede deshacer.`,
          () => this.eventoService.borrarFisico(fila.id)
        );
        break;
    }
  }

  private confirmarYEjecutar(mensaje: string, peticion: () => Observable<void>): void {
    if (!confirm(mensaje)) return;

    this.cargando.set(true);
    this.error.set(null);

    peticion().subscribe({
      next: () => this.cargarEventos(),
      error: (e: HttpErrorResponse) => {
        this.error.set(
          e.status === 0
            ? 'No se pudo conectar con el servidor.'
            : e.status === 403
              ? 'No tienes permiso para realizar esta operación.'
              : e.error?.mensaje ?? 'No se pudo completar la operación.'
        );
        this.cargando.set(false);
      }
    });
  }

  abrirCrear(): void {
    this.eventoSeleccionado.set(null);
    this.mostrarModal.set(true);
  }

  abrirModificar(evento: EventoResponse): void {
    this.eventoSeleccionado.set(evento);
    this.mostrarModal.set(true);
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
    this.eventoSeleccionado.set(null);
  }

  guardarEvento(): void {
    this.cerrarModal();
    this.cargarEventos();
  }
}