import { Component, input, output } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Eventos } from './eventos';
import { AuthService } from '../../services/auth.service';
import { EventoService } from '../../services/evento.service';

import { EventoResponse } from '../../interfaces/evento-response';
import { UsuarioResponse } from '../../interfaces/usuario-response';
import { UsuarioRolResponse } from '../../interfaces/usuario-rol-response';
import { RolResponse } from '../../interfaces/rol-response';
import { ComentarioResponse } from '../../interfaces/comentario-response';
import { RegionEnum } from '../../enums/region-enum';
import { Pagina } from '../../interfaces/pagina';
import { Accion, ACCIONES_EVENTO } from '../../interfaces/accion';
import { ROLES } from '../../interfaces/roles';

@Component({
  selector: 'app-evento-card',
  standalone: true,
  template: '',
})

class EventoCardStub {
  evento = input.required<EventoResponse>();
  acciones = input<Accion[]>([]);
  ejecutarAccion = output<{
    accionId: string;
    fila: EventoResponse;
  }>();
}

@Component({
  selector: 'app-evento-modal',
  standalone: true,
  template: '',
})

class EventoModalStub {
  evento = input<EventoResponse | null>(null);
  guardado = output<void>();
  cancelado = output<void>();
}

describe('Eventos', () => {
  let fixture: ComponentFixture<Eventos>;
  let component: Eventos;

  const authService = {
    isLoggedIn: vi.fn(),
    hasAnyRole: vi.fn(),
  };

  const eventoService = {
    obtenerTodos: vi.fn(),
    obtenerTodosActivos: vi.fn(),
    borrarLogico: vi.fn(),
    borrarFisico: vi.fn(),
  };

  const rol: RolResponse = {
    id: 1,
    nombre: ROLES.ADMIN,
  };

  const asignacionRol: UsuarioRolResponse = {
    id: 1,
    id_usuario: 1,
    rol,
  };

  const usuarioBase: UsuarioResponse = {
    id: 1,
    username: 'usuario_test',
    nombre: 'Juan',
    appat: 'Perez',
    email: 'juan@correo.cl',
    isActive: true,
    asignacionesRoles: [asignacionRol],
  };

  const comentarioBase: ComentarioResponse = {
    id: 1,
    contenido: 'Excelente evento.',
    escritorComentario: usuarioBase,
    eventoId: 1,
    fechaCreacion: '2026-12-10T10:00:00',
    fechaModificacion: '2026-12-10T10:00:00',
  };

  const eventoBase: EventoResponse = {
    id: 1,
    titulo: 'Torneo de videojuegos',
    autorEvento: usuarioBase,
    fechaInicioEvento: '2027-01-10T10:00:00',
    fechaTerminoEvento: '2027-01-10T18:00:00',
    ubicacion: 'Rancagua',
    region: RegionEnum.LIBERTADOR_BERNARDO_O1HIGGINS,
    fechaCreacion: '2026-12-01T10:00:00',
    fechaModificacion: '2026-12-01T10:00:00',
    isActive: true,
    comentarios: [comentarioBase],
  };

  const eventoSegundo: EventoResponse = {
    ...eventoBase,
    id: 2,
    titulo: 'Campeonato gamer',
    comentarios: [],
  };

  function crearPagina(
    contenido: EventoResponse[],
    paginaActual = 0,
    totalPaginas = 1,
  ): Pagina<EventoResponse> {
    return {
      contenido,
      paginaActual,
      tamanio: 6,
      totalElementos: contenido.length,
      totalPaginas,
    };
  }

  interface OpcionesComponente {
    autenticado?: boolean;
    puedeGestionar?: boolean;
    respuestaInicial?: Observable<Pagina<EventoResponse>>;
    respuestas?: Observable<Pagina<EventoResponse>>[];
  }

  function crearComponente(
    opciones: OpcionesComponente = {},
  ): void {
    const {
      autenticado = false,
      puedeGestionar = false,
      respuestaInicial = of(crearPagina([eventoBase])),
      respuestas = [],
    } = opciones;

    authService.isLoggedIn.mockReturnValue(autenticado);
    authService.hasAnyRole.mockReturnValue(puedeGestionar);

    eventoService.obtenerTodos.mockReturnValue(
      of(crearPagina([eventoBase]))
    );

    eventoService.obtenerTodosActivos.mockReturnValue(
      of(crearPagina([eventoBase]))
    );

    eventoService.borrarLogico.mockReturnValue(of(undefined));
    eventoService.borrarFisico.mockReturnValue(of(undefined));

    const servicioListado = autenticado && puedeGestionar
      ? eventoService.obtenerTodos
      : eventoService.obtenerTodosActivos;

    servicioListado.mockReturnValue(respuestaInicial);

    for (const respuesta of respuestas) {
      servicioListado.mockReturnValueOnce(respuesta);
    }

    fixture = TestBed.createComponent(Eventos);
    component = fixture.componentInstance;

    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [Eventos],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
        {
          provide: EventoService,
          useValue: eventoService,
        },
      ],
    })
      .overrideComponent(Eventos, {
        set: {
          imports: [EventoCardStub, EventoModalStub],
        },
      })
      .compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debería crear el componente', () => {
    crearComponente();

    expect(component).toBeTruthy();
  });

  it('debería iniciar con los eventos vacíos antes de recibir la respuesta', () => {
    const respuesta = new Subject<Pagina<EventoResponse>>();

    crearComponente({
      respuestaInicial: respuesta.asObservable(),
    });

    expect(component.eventos()).toEqual([]);
  });

  it('debería iniciar con el estado de carga desactivado después de recibir los eventos', () => {
    crearComponente();

    expect(component.cargando()).toBe(false);
  });

  it('debería iniciar sin errores', () => {
    crearComponente();

    expect(component.error()).toBe(null);
  });

  it('debería iniciar sin mostrar el modal', () => {
    crearComponente();

    expect(component.mostrarModal()).toBe(false);
  });

  it('debería iniciar sin un evento seleccionado', () => {
    crearComponente();

    expect(component.eventoSeleccionado()).toBe(null);
  });

  it('debería obtener todos los eventos cuando el usuario puede gestionar', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    expect(eventoService.obtenerTodos).toHaveBeenCalledWith(0, 6);
    expect(eventoService.obtenerTodosActivos).not.toHaveBeenCalled();
  });

  it('debería obtener solamente eventos activos cuando el usuario no puede gestionar', () => {
    crearComponente();

    expect(eventoService.obtenerTodosActivos).toHaveBeenCalledWith(0, 6);
    expect(eventoService.obtenerTodos).not.toHaveBeenCalled();
  });

  it('debería comprobar los roles cuando el usuario está autenticado', () => {
    crearComponente({
      autenticado: true,
    });

    expect(authService.hasAnyRole).toHaveBeenCalledWith(
      ROLES.ADMIN,
      ROLES.MODERADOR,
    );
  });

  it('no debería comprobar los roles cuando el usuario no está autenticado', () => {
    crearComponente();

    expect(authService.hasAnyRole).not.toHaveBeenCalled();
  });

  it('no debería permitir gestionar cuando el usuario no está autenticado', () => {
    crearComponente({
      autenticado: false,
      puedeGestionar: true,
    });

    expect(component.puedeGestionar()).toBe(false);
  });

  it('debería permitir gestionar cuando el usuario está autenticado y tiene un rol permitido', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    expect(component.puedeGestionar()).toBe(true);
  });

  it('debería guardar los eventos recibidos del servicio', () => {
    crearComponente();

    expect(component.eventos()).toEqual([eventoBase]);
  });

  it('debería desactivar la carga cuando recibe los eventos', () => {
    crearComponente();

    expect(component.cargando()).toBe(false);
  });

  it('debería activar hayMas cuando existen más páginas', () => {
    crearComponente({
      respuestaInicial: of(crearPagina([eventoBase], 0, 3)),
    });

    expect(component.hayMas()).toBe(true);
  });

  it('debería desactivar hayMas cuando no existen más páginas', () => {
    crearComponente({
      respuestaInicial: of(crearPagina([eventoBase], 0, 1)),
    });

    expect(component.hayMas()).toBe(false);
  });

  it('debería mostrar un error cuando falla la carga de eventos', () => {
    crearComponente({
      respuestaInicial: throwError(() => new Error('Error de servidor')),
    });

    expect(component.error()).toBe(
      'No se pudieron cargar los eventos.',
    );
  });

  it('debería desactivar la carga cuando ocurre un error al obtener eventos', () => {
    crearComponente({
      respuestaInicial: throwError(() => new Error('Error de servidor')),
    });

    expect(component.cargando()).toBe(false);
  });

  it('debería solicitar la siguiente página cuando se llama a cargarMas', () => {
    crearComponente({
      respuestas: [
        of(crearPagina([eventoBase], 0, 3)),
        of(crearPagina([eventoSegundo], 1, 3)),
      ],
    });

    component.cargarMas();

    expect(eventoService.obtenerTodosActivos).toHaveBeenNthCalledWith(
      2,
      1,
      6,
    );
  });

  it('debería agregar los eventos de la siguiente página sin reemplazar los anteriores', () => {
    crearComponente({
      respuestas: [
        of(crearPagina([eventoBase], 0, 3)),
        of(crearPagina([eventoSegundo], 1, 3)),
      ],
    });

    component.cargarMas();

    expect(component.eventos()).toEqual([
      eventoBase,
      eventoSegundo,
    ]);
  });

  it('no debería cargar otra página cuando ya está cargando', () => {
    const respuesta = new Subject<Pagina<EventoResponse>>();

    crearComponente({
      respuestaInicial: respuesta.asObservable(),
    });

    expect(component.cargando()).toBe(true);

    component.cargarMas();

    expect(eventoService.obtenerTodosActivos).toHaveBeenCalledTimes(1);

    respuesta.next(crearPagina([eventoBase], 0, 3));
    respuesta.complete();
  });

  it('no debería cargar otra página cuando no hay más eventos', () => {
    crearComponente();

    component.cargarMas();

    expect(eventoService.obtenerTodosActivos).toHaveBeenCalledTimes(1);
  });

  it('debería actualizar hayMas después de cargar otra página', () => {
    crearComponente({
      respuestas: [
        of(crearPagina([eventoBase], 0, 3)),
        of(crearPagina([eventoSegundo], 1, 2)),
      ],
    });

    component.cargarMas();

    expect(component.hayMas()).toBe(false);
  });

  it('debería reiniciar la paginación cuando se cargan nuevamente los eventos', () => {
    crearComponente({
      respuestas: [
        of(crearPagina([eventoBase], 1, 3)),
        of(crearPagina([eventoSegundo], 0, 1)),
      ],
    });

    component.cargarEventos();

    expect(eventoService.obtenerTodosActivos).toHaveBeenLastCalledWith(
      0,
      6,
    );

    expect(component.eventos()).toEqual([eventoSegundo]);
    expect(component.hayMas()).toBe(false);
  });

  it('debería entregar una lista vacía de acciones cuando no puede gestionar', () => {
    crearComponente();

    expect(component.acciones()).toEqual([]);
  });

  it('debería entregar tres acciones cuando puede gestionar', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    expect(component.acciones()).toHaveLength(3);
  });

  it('debería incluir la acción de modificar', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    expect(component.acciones()).toContainEqual({
      id: ACCIONES_EVENTO.MODIFICAR,
      titulo: 'Modificar',
      icono: 'bi bi-pencil',
      clase: 'btn-outline-primary',
    });
  });

  it('debería incluir la acción de desactivar', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    expect(component.acciones()).toContainEqual({
      id: ACCIONES_EVENTO.DESACTIVAR,
      titulo: 'Desactivar',
      icono: 'bi bi-ban',
      clase: 'btn-outline-danger',
    });
  });

  it('debería incluir la acción de eliminar', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    expect(component.acciones()).toContainEqual({
      id: ACCIONES_EVENTO.ELIMINAR,
      titulo: 'Eliminar',
      icono: 'bi bi-trash',
      clase: 'btn-danger',
    });
  });

  it('debería abrir el modal para crear un evento', () => {
    crearComponente();

    component.abrirCrear();

    expect(component.mostrarModal()).toBe(true);
  });

  it('debería limpiar el evento seleccionado al abrir el modal de creación', () => {
    crearComponente();

    component.eventoSeleccionado.set(eventoBase);
    component.abrirCrear();

    expect(component.eventoSeleccionado()).toBe(null);
  });

  it('debería abrir el modal para modificar un evento', () => {
    crearComponente();

    component.abrirModificar(eventoBase);

    expect(component.mostrarModal()).toBe(true);
  });

  it('debería guardar el evento seleccionado al abrir el modal de modificación', () => {
    crearComponente();

    component.abrirModificar(eventoBase);

    expect(component.eventoSeleccionado()).toEqual(eventoBase);
  });

  it('debería cerrar el modal', () => {
    crearComponente();

    component.abrirCrear();
    component.cerrarModal();

    expect(component.mostrarModal()).toBe(false);
  });

  it('debería limpiar el evento seleccionado al cerrar el modal', () => {
    crearComponente();

    component.abrirModificar(eventoBase);
    component.cerrarModal();

    expect(component.eventoSeleccionado()).toBe(null);
  });

  it('debería cerrar el modal y recargar los eventos después de guardar', () => {
    crearComponente();

    component.abrirCrear();
    component.guardarEvento();

    expect(component.mostrarModal()).toBe(false);
    expect(eventoService.obtenerTodosActivos).toHaveBeenCalledTimes(2);
  });

  it('debería abrir el modal de modificación al ejecutar esa acción', () => {
    crearComponente();

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.MODIFICAR,
      fila: eventoBase,
    });

    expect(component.mostrarModal()).toBe(true);
    expect(component.eventoSeleccionado()).toEqual(eventoBase);
  });

  it('debería solicitar confirmación antes de desactivar un evento', () => {
    crearComponente();

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(confirmSpy).toHaveBeenCalledWith(
      '¿Desactivar el evento "Torneo de videojuegos"?',
    );
  });

  it('no debería desactivar el evento cuando se cancela la confirmación', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(eventoService.borrarLogico).not.toHaveBeenCalled();
  });

  it('debería desactivar el evento cuando se confirma la operación', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(eventoService.borrarLogico).toHaveBeenCalledWith(eventoBase.id);
  });

  it('debería solicitar confirmación antes de eliminar definitivamente un evento', () => {
    crearComponente();

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.ELIMINAR,
      fila: eventoBase,
    });

    expect(confirmSpy).toHaveBeenCalledWith(
      '¿Eliminar definitivamente el evento "Torneo de videojuegos"? No se puede deshacer.',
    );
  });

  it('no debería eliminar el evento cuando se cancela la confirmación', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.ELIMINAR,
      fila: eventoBase,
    });

    expect(eventoService.borrarFisico).not.toHaveBeenCalled();
  });

  it('debería eliminar definitivamente el evento cuando se confirma la operación', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.ELIMINAR,
      fila: eventoBase,
    });

    expect(eventoService.borrarFisico).toHaveBeenCalledWith(eventoBase.id);
  });

  it('debería recargar los eventos después de desactivar uno correctamente', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(eventoService.obtenerTodosActivos).toHaveBeenCalledTimes(2);
  });

  it('debería recargar los eventos después de eliminar uno correctamente', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.ELIMINAR,
      fila: eventoBase,
    });

    expect(eventoService.obtenerTodosActivos).toHaveBeenCalledTimes(2);
  });

  it('debería mostrar un error de conexión cuando falla una operación con estado 0', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    eventoService.borrarLogico.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 0,
        error: {},
      })),
    );

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(component.error()).toBe(
      'No se pudo conectar con el servidor.',
    );
  });

  it('debería mostrar un error de permisos cuando el servidor responde 403', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    eventoService.borrarLogico.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 403,
        error: {},
      })),
    );

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(component.error()).toBe(
      'No tienes permiso para realizar esta operación.',
    );
  });

  it('debería mostrar el mensaje entregado por el servidor ante otro error', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    eventoService.borrarFisico.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: {
          mensaje: 'No se puede eliminar el evento.',
        },
      })),
    );

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.ELIMINAR,
      fila: eventoBase,
    });

    expect(component.error()).toBe('No se puede eliminar el evento.');
  });

  it('debería mostrar un mensaje genérico cuando el servidor no entrega detalles', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    eventoService.borrarFisico.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 500,
        error: {},
      })),
    );

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.ELIMINAR,
      fila: eventoBase,
    });

    expect(component.error()).toBe(
      'No se pudo completar la operación.',
    );
  });

  it('debería desactivar la carga cuando falla una operación', () => {
    crearComponente();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    eventoService.borrarLogico.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 500,
        error: {},
      })),
    );

    component.ejecutarAccion({
      accionId: ACCIONES_EVENTO.DESACTIVAR,
      fila: eventoBase,
    });

    expect(component.cargando()).toBe(false);
  });

  it('debería mostrar el título Eventos', () => {
    crearComponente();

    expect(fixture.nativeElement.textContent).toContain('Eventos');
  });

  it('debería mostrar la descripción de los eventos', () => {
    crearComponente();

    expect(fixture.nativeElement.textContent).toContain(
      'Descubre los próximos eventos de la comunidad gamer.',
    );
  });

  it('debería mostrar las tarjetas de eventos cuando existen eventos', () => {
    crearComponente();

    const tarjetas = fixture.nativeElement.querySelectorAll(
      'app-evento-card',
    );

    expect(tarjetas.length).toBe(1);
  });

  it('debería mostrar el botón Crear evento cuando puede gestionar', () => {
    crearComponente({
      autenticado: true,
      puedeGestionar: true,
    });

    const boton = fixture.nativeElement.querySelector('.btn-primary');

    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Crear evento');
  });

  it('no debería mostrar el botón Crear evento cuando no puede gestionar', () => {
    crearComponente();

    const botones = fixture.nativeElement.querySelectorAll('button');

    const crear = Array.from(botones).some(
      (boton) => (boton as HTMLButtonElement).textContent?.includes('Crear evento'),
    );

    expect(crear).toBe(false);
  });

  it('debería mostrar el mensaje cuando no existen eventos', () => {
    crearComponente({
      respuestaInicial: of(crearPagina([])),
    });

    expect(fixture.nativeElement.textContent).toContain(
      'Aún no hay eventos',
    );
  });

  it('no debería mostrar el mensaje de lista vacía mientras carga', () => {
    const respuesta = new Subject<Pagina<EventoResponse>>();

    crearComponente({
      respuestaInicial: respuesta.asObservable(),
    });

    expect(fixture.nativeElement.textContent).not.toContain(
      'Aún no hay eventos',
    );

    respuesta.next(crearPagina([]));
    respuesta.complete();

    fixture.detectChanges();
  });

  it('debería mostrar el indicador de carga mientras espera la respuesta', () => {
    const respuesta = new Subject<Pagina<EventoResponse>>();

    crearComponente({
      respuestaInicial: respuesta.asObservable(),
    });

    expect(
      fixture.nativeElement.querySelector('.spinner-border'),
    ).toBeTruthy();

    respuesta.next(crearPagina([]));
    respuesta.complete();
  });

  it('debería mostrar el mensaje de error cuando ocurre un fallo de carga', () => {
    crearComponente({
      respuestaInicial: throwError(() => new Error('Error')),
    });

    expect(fixture.nativeElement.textContent).toContain(
      'No se pudieron cargar los eventos.',
    );
  });

  it('debería mostrar el botón Cargar más eventos cuando hay más páginas', () => {
    crearComponente({
      respuestaInicial: of(crearPagina([eventoBase], 0, 3)),
    });

    expect(fixture.nativeElement.textContent).toContain(
      'Cargar más eventos',
    );
  });

  it('no debería mostrar el botón Cargar más eventos cuando no hay más páginas', () => {
    crearComponente();

    expect(fixture.nativeElement.textContent).not.toContain(
      'Cargar más eventos',
    );
  });

  it('debería mostrar el modal cuando se solicita crear un evento', () => {
    crearComponente();

    component.abrirCrear();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('app-evento-modal'),
    ).toBeTruthy();
  });

  it('debería mostrar el modal con el evento seleccionado para modificar', () => {
    crearComponente();

    component.abrirModificar(eventoBase);
    fixture.detectChanges();

    const modal = fixture.debugElement.children.find(
      elemento =>
        elemento.nativeElement.tagName.toLowerCase() === 'app-evento-modal',
    );

    expect(modal).toBeTruthy();
    expect(modal?.componentInstance.evento()).toEqual(eventoBase);
  });

  it('debería ocultar el modal después de cerrarlo', () => {
    crearComponente();

    component.abrirCrear();
    fixture.detectChanges();

    component.cerrarModal();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('app-evento-modal'),
    ).toBeNull();
  });

    it('no debería ejecutar ninguna operación cuando recibe una acción desconocida', () => {
    crearComponente();

    component.ejecutarAccion({
      accionId: 'ACCION_DESCONOCIDA',
      fila: eventoBase,
    });

    expect(component.mostrarModal()).toBe(false);
    expect(eventoService.borrarLogico).not.toHaveBeenCalled();
    expect(eventoService.borrarFisico).not.toHaveBeenCalled();
  });

});
