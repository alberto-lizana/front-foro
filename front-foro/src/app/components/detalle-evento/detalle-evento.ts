import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { EventoService } from '../../services/evento.service';
import { ComentarioService } from '../../services/comentario.service';
import { AuthService } from '../../services/auth.service';

import { EventoResponse } from '../../interfaces/evento-response';
import { ComentarioResponse } from '../../interfaces/comentario-response';
import { Accion, ACCIONES_COMENTARIO } from '../../interfaces/accion';
import { ROLES } from '../../interfaces/roles';
import { obtenerNombreRegion } from '../../enums/region-enum';

@Component({
  selector: 'app-detalle-evento',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './detalle-evento.html',
  styleUrl: './detalle-evento.css',
})
export class DetalleEvento implements OnInit {

  // Dependencias
  private readonly route = inject(ActivatedRoute);
  private readonly eventoService = inject(EventoService);
  private readonly comentarioService = inject(ComentarioService);

  readonly auth = inject(AuthService);

  readonly ACCION = ACCIONES_COMENTARIO;

  readonly evento = signal<EventoResponse | null>(null);
  readonly comentarios = signal<ComentarioResponse[]>([]);

  readonly cargando = signal(true);
  readonly cargandoComentarios = signal(true);
  readonly publicando = signal(false);
  readonly guardandoEdicion = signal(false);
  readonly eliminandoId = signal<number | null>(null);

  readonly comentarioEditandoId = signal<number | null>(null);
  readonly nuevoComentario = signal('');
  readonly contenidoEdicion = signal('');

  readonly error = signal<string | null>(null);
  readonly errorComentarios = signal<string | null>(null);
  readonly errorPublicacion = signal<string | null>(null);
  readonly errorEdicion = signal<string | null>(null);

  readonly puedeGestionar = computed(() =>
    this.auth.isLoggedIn() &&
    this.auth.hasAnyRole(ROLES.ADMIN, ROLES.MODERADOR)
  );

  readonly regionNombre = computed(() => {
    const region = this.evento()?.region;
    return region ? obtenerNombreRegion(region) : 'Sin región';
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || isNaN(id)) {
      this.error.set('El identificador del evento no es válido.');
      this.cargando.set(false);
      this.cargandoComentarios.set(false);
      return;
    }

    this.obtenerEvento(id);
    this.obtenerComentarios(id);
  }

  private obtenerEvento(id: number): void {
    const peticion = this.puedeGestionar()
      ? this.eventoService.obtenerPorId(id)
      : this.eventoService.obtenerActivoPorId(id);

    peticion.subscribe({
      next: (data) => {
        this.evento.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo obtener el evento.');
        this.cargando.set(false);
      }
    });
  }

  private obtenerComentarios(eventoId: number): void {
    this.comentarioService.obtenerPorEventoId(eventoId).subscribe({
      next: (pagina) => {
        this.comentarios.set(pagina.content ?? []);
        this.cargandoComentarios.set(false);
      },
      error: () => {
        this.errorComentarios.set('No se pudieron obtener los comentarios.');
        this.cargandoComentarios.set(false);
      }
    });
  }

  crearComentario(): void {
    const contenido = this.nuevoComentario().trim();
    const evento = this.evento();

    if (!evento || !contenido || contenido.length > 1000) return;
    if (!this.auth.isLoggedIn()) return;

    this.publicando.set(true);
    this.errorPublicacion.set(null);

    this.comentarioService.crear({ eventoId: evento.id, contenido }).subscribe({
      next: () => {
        this.nuevoComentario.set('');
        this.publicando.set(false);
        this.obtenerComentarios(evento.id);
      },
      error: () => {
        this.errorPublicacion.set('No se pudo publicar el comentario.');
        this.publicando.set(false);
      }
    });
  }

  puedeModificar(comentario: ComentarioResponse): boolean {
    return comentario.escritorComentario.username === this.auth.username();
  }

  puedeEliminar(comentario: ComentarioResponse): boolean {
    return this.puedeModificar(comentario) ||
      this.auth.hasAnyRole(ROLES.MODERADOR, ROLES.ADMIN);
  }

  accionesVisibles(comentario: ComentarioResponse): Accion[] {
    const acciones: Accion[] = [];

    if (this.puedeModificar(comentario)) {
      acciones.push({
        id: ACCIONES_COMENTARIO.MODIFICAR,
        titulo: 'Modificar comentario',
        icono: 'bi bi-pencil',
        clase: 'btn-outline-info',
      });
    }

    if (this.puedeEliminar(comentario)) {
      acciones.push({
        id: ACCIONES_COMENTARIO.ELIMINAR,
        titulo: 'Eliminar comentario',
        icono: 'bi bi-trash',
        clase: 'btn-outline-danger',
      });
    }

    return acciones;
  }

  ejecutar(accionId: string, comentario: ComentarioResponse): void {
    switch (accionId) {
      case ACCIONES_COMENTARIO.MODIFICAR:
        this.iniciarEdicion(comentario);
        break;

      case ACCIONES_COMENTARIO.ELIMINAR:
        this.eliminarComentario(comentario);
        break;
    }
  }

  iniciarEdicion(comentario: ComentarioResponse): void {
    this.comentarioEditandoId.set(comentario.id);
    this.contenidoEdicion.set(comentario.contenido);
    this.errorEdicion.set(null);
  }

  cancelarEdicion(): void {
    this.comentarioEditandoId.set(null);
    this.contenidoEdicion.set('');
    this.errorEdicion.set(null);
  }

  guardarEdicion(comentario: ComentarioResponse): void {
    const contenido = this.contenidoEdicion().trim();

    if (!contenido || contenido.length > 1000) {
      this.errorEdicion.set('El comentario debe tener entre 1 y 1000 caracteres.');
      return;
    }

    this.guardandoEdicion.set(true);
    this.errorEdicion.set(null);

    this.comentarioService.modificar({
      comentarioId: comentario.id,
      contenido
    }).subscribe({
      next: (actualizado) => {
        this.comentarios.update(lista =>
          lista.map(c => c.id === actualizado.id ? actualizado : c)
        );
        this.guardandoEdicion.set(false);
        this.cancelarEdicion();
      },
      error: () => {
        this.errorEdicion.set('No se pudo modificar el comentario.');
        this.guardandoEdicion.set(false);
      }
    });
  }

  eliminarComentario(comentario: ComentarioResponse): void {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este comentario?')) {
      return;
    }

    this.eliminandoId.set(comentario.id);

    this.comentarioService.eliminar(comentario.id).subscribe({
      next: () => {
        this.comentarios.update(lista => lista.filter(c => c.id !== comentario.id));
        this.eliminandoId.set(null);
      },
      error: () => {
        this.eliminandoId.set(null);
      }
    });
  }
}