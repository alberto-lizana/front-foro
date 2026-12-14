import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DetalleEvento } from './detalle-evento';

import { EventoService } from '../../services/evento.service';
import { ComentarioService } from '../../services/comentario.service';
import { AuthService } from '../../services/auth.service';

import { EventoResponse } from '../../interfaces/evento-response';
import { ComentarioResponse } from '../../interfaces/comentario-response';
import { RegionEnum } from '../../enums/region-enum';
import { ROLES } from '../../interfaces/roles';

describe('DetalleEvento', () => {
  let fixture: ComponentFixture<DetalleEvento>;
  let component: DetalleEvento;

  let routeMock: {
    snapshot: {
      paramMap: {
        get: ReturnType<typeof vi.fn>;
      };
    };
  };

  const eventoMock: EventoResponse = {
    id: 1,
    titulo: 'Torneo de videojuegos',
    autorEvento: {
      id: 1,
      username: 'organizador',
      nombre: 'Juan',
      appat: 'Pérez',
      email: 'juan@example.com',
      isActive: true,
      asignacionesRoles: []
    },
    fechaInicioEvento: '2026-12-20T10:00:00',
    fechaTerminoEvento: '2026-12-20T18:00:00',
    ubicacion: 'Santiago',
    region: RegionEnum.METROPOLITANA,
    fechaCreacion: '2026-12-01T10:00:00',
    fechaModificacion: '2026-12-02T10:00:00',
    isActive: true,
    comentarios: []
  };

  const usuarioMock = {
    id: 2,
    username: 'usuario1',
    nombre: 'Pedro',
    appat: 'González',
    email: 'pedro@example.com',
    isActive: true,
    asignacionesRoles: []
  };

  const comentarioMock: ComentarioResponse = {
    id: 10,
    contenido: 'Excelente evento',
    escritorComentario: usuarioMock,
    eventoId: 1,
    fechaCreacion: '2026-12-05T10:00:00',
    fechaModificacion: '2026-12-05T10:00:00'
  };

  const comentarioActualizado: ComentarioResponse = {
    ...comentarioMock,
    contenido: 'Comentario actualizado',
    fechaModificacion: '2026-12-06T10:00:00'
  };

  const eventoServiceMock = {
    obtenerPorId: vi.fn(),
    obtenerActivoPorId: vi.fn()
  };

  const comentarioServiceMock = {
    obtenerPorEventoId: vi.fn(),
    crear: vi.fn(),
    modificar: vi.fn(),
    eliminar: vi.fn()
  };

  const authServiceMock = {
    isLoggedIn: vi.fn(),
    hasAnyRole: vi.fn(),
    username: vi.fn()
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    routeMock = {
      snapshot: {
        paramMap: {
          get: vi.fn().mockReturnValue('1')
        }
      }
    };

    eventoServiceMock.obtenerPorId.mockReturnValue(of(eventoMock));
    eventoServiceMock.obtenerActivoPorId.mockReturnValue(of(eventoMock));

    comentarioServiceMock.obtenerPorEventoId.mockReturnValue(
      of({ content: [comentarioMock] })
    );

    comentarioServiceMock.crear.mockReturnValue(of(comentarioMock));
    comentarioServiceMock.modificar.mockReturnValue(of(comentarioActualizado));
    comentarioServiceMock.eliminar.mockReturnValue(of(void 0));

    authServiceMock.isLoggedIn.mockReturnValue(false);
    authServiceMock.hasAnyRole.mockReturnValue(false);
    authServiceMock.username.mockReturnValue('visitante');

    await TestBed.configureTestingModule({
      imports: [DetalleEvento],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: routeMock
        },
        {
          provide: EventoService,
          useValue: eventoServiceMock
        },
        {
          provide: ComentarioService,
          useValue: comentarioServiceMock
        },
        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DetalleEvento);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const iniciar = () => {
    fixture.detectChanges();
  };

  describe('Inicialización', () => {
    it('debería crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debería iniciar con los estados de carga activos', () => {
      expect(component.cargando()).toBe(true);
      expect(component.cargandoComentarios()).toBe(true);
    });

    it('debería iniciar sin evento ni comentarios', () => {
      expect(component.evento()).toBeNull();
      expect(component.comentarios()).toEqual([]);
    });

    it('debería obtener el identificador desde la ruta', () => {
      iniciar();

      expect(routeMock.snapshot.paramMap.get).toHaveBeenCalledWith('id');
      expect(eventoServiceMock.obtenerActivoPorId).toHaveBeenCalledWith(1);
      expect(comentarioServiceMock.obtenerPorEventoId).toHaveBeenCalledWith(1);
    });

    it('debería mostrar un error si el identificador no es válido', () => {
      routeMock.snapshot.paramMap.get.mockReturnValue('abc');

      iniciar();

      expect(component.error()).toBe(
        'El identificador del evento no es válido.'
      );

      expect(component.cargando()).toBe(false);
      expect(component.cargandoComentarios()).toBe(false);

      expect(eventoServiceMock.obtenerActivoPorId).not.toHaveBeenCalled();
      expect(eventoServiceMock.obtenerPorId).not.toHaveBeenCalled();
      expect(comentarioServiceMock.obtenerPorEventoId).not.toHaveBeenCalled();
    });

    it('debería mostrar un error si el identificador es cero', () => {
      routeMock.snapshot.paramMap.get.mockReturnValue('0');

      iniciar();

      expect(component.error()).toBe(
        'El identificador del evento no es válido.'
      );

      expect(component.cargando()).toBe(false);
      expect(component.cargandoComentarios()).toBe(false);
    });

    it('debería mostrar un error si el identificador está vacío', () => {
      routeMock.snapshot.paramMap.get.mockReturnValue('');

      iniciar();

      expect(component.error()).toBe(
        'El identificador del evento no es válido.'
      );
    });
  });

  describe('Permisos de gestión', () => {
    it('debería permitir gestionar cuando el usuario está autenticado y tiene rol administrador', () => {
      authServiceMock.isLoggedIn.mockReturnValue(true);
      authServiceMock.hasAnyRole.mockReturnValue(true);

      expect(component.puedeGestionar()).toBe(true);
    });

    it('debería permitir gestionar cuando el usuario está autenticado y tiene rol moderador', () => {
      authServiceMock.isLoggedIn.mockReturnValue(true);
      authServiceMock.hasAnyRole.mockReturnValue(true);

      expect(component.puedeGestionar()).toBe(true);

      expect(authServiceMock.hasAnyRole).toHaveBeenCalledWith(
        ROLES.ADMIN,
        ROLES.MODERADOR
      );
    });

    it('no debería permitir gestionar cuando el usuario no está autenticado', () => {
      authServiceMock.isLoggedIn.mockReturnValue(false);

      expect(component.puedeGestionar()).toBe(false);
    });

    it('no debería permitir gestionar cuando no tiene roles autorizados', () => {
      authServiceMock.isLoggedIn.mockReturnValue(true);
      authServiceMock.hasAnyRole.mockReturnValue(false);

      expect(component.puedeGestionar()).toBe(false);
    });

    it('debería obtener el evento completo cuando puede gestionar', () => {
      authServiceMock.isLoggedIn.mockReturnValue(true);
      authServiceMock.hasAnyRole.mockReturnValue(true);

      iniciar();

      expect(eventoServiceMock.obtenerPorId).toHaveBeenCalledWith(1);
      expect(eventoServiceMock.obtenerActivoPorId).not.toHaveBeenCalled();
    });

    it('debería obtener solamente el evento activo cuando no puede gestionar', () => {
      iniciar();

      expect(eventoServiceMock.obtenerActivoPorId).toHaveBeenCalledWith(1);
      expect(eventoServiceMock.obtenerPorId).not.toHaveBeenCalled();
    });
  });

  describe('Obtención del evento', () => {
    it('debería guardar el evento recibido', () => {
      iniciar();

      expect(component.evento()).toEqual(eventoMock);
    });

    it('debería finalizar la carga del evento cuando la respuesta es exitosa', () => {
      iniciar();

      expect(component.cargando()).toBe(false);
    });

    it('debería mostrar un error cuando falla la obtención del evento', () => {
      eventoServiceMock.obtenerActivoPorId.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      iniciar();

      expect(component.error()).toBe('No se pudo obtener el evento.');
      expect(component.cargando()).toBe(false);
    });

    it('debería mantener el evento vacío cuando falla la petición', () => {
      eventoServiceMock.obtenerActivoPorId.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      iniciar();

      expect(component.evento()).toBeNull();
    });
  });

  describe('Obtención de comentarios', () => {
    it('debería guardar los comentarios recibidos', () => {
      iniciar();

      expect(component.comentarios()).toEqual([comentarioMock]);
    });

    it('debería finalizar la carga de comentarios cuando la respuesta es exitosa', () => {
      iniciar();

      expect(component.cargandoComentarios()).toBe(false);
    });

    it('debería iniciar con una lista vacía cuando content es null', () => {
      comentarioServiceMock.obtenerPorEventoId.mockReturnValueOnce(
        of({ content: null })
      );

      iniciar();

      expect(component.comentarios()).toEqual([]);
    });

    it('debería mostrar un error cuando falla la obtención de comentarios', () => {
      comentarioServiceMock.obtenerPorEventoId.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      iniciar();

      expect(component.errorComentarios()).toBe(
        'No se pudieron obtener los comentarios.'
      );

      expect(component.cargandoComentarios()).toBe(false);
    });
  });

  describe('Región del evento', () => {
    it('debería mostrar el nombre de la región del evento', () => {
      iniciar();

      expect(component.regionNombre()).toBe('METROPOLITANA');
    });

    it('debería mostrar Sin región cuando el evento no tiene región', () => {
      eventoServiceMock.obtenerActivoPorId.mockReturnValueOnce(
        of({
          ...eventoMock,
          region: null
        })
      );

      iniciar();

      expect(component.regionNombre()).toBe('Sin región');
    });

    it('debería mostrar Sin región cuando no existe un evento cargado', () => {
      expect(component.regionNombre()).toBe('Sin región');
    });
  });

  describe('Permisos sobre comentarios', () => {
    it('debería permitir modificar un comentario escrito por el usuario autenticado', () => {
      authServiceMock.username.mockReturnValue('usuario1');

      expect(component.puedeModificar(comentarioMock)).toBe(true);
    });

    it('no debería permitir modificar un comentario de otro usuario', () => {
      authServiceMock.username.mockReturnValue('otroUsuario');

      expect(component.puedeModificar(comentarioMock)).toBe(false);
    });

    it('debería permitir eliminar un comentario propio', () => {
      authServiceMock.username.mockReturnValue('usuario1');

      expect(component.puedeEliminar(comentarioMock)).toBe(true);
    });

    it('debería permitir eliminar un comentario cuando tiene rol moderador', () => {
      authServiceMock.username.mockReturnValue('otroUsuario');
      authServiceMock.hasAnyRole.mockReturnValue(true);

      expect(component.puedeEliminar(comentarioMock)).toBe(true);

      expect(authServiceMock.hasAnyRole).toHaveBeenCalledWith(
        ROLES.MODERADOR,
        ROLES.ADMIN
      );
    });

    it('debería permitir eliminar un comentario cuando tiene rol administrador', () => {
      authServiceMock.username.mockReturnValue('otroUsuario');
      authServiceMock.hasAnyRole.mockReturnValue(true);

      expect(component.puedeEliminar(comentarioMock)).toBe(true);
    });

    it('no debería permitir eliminar un comentario ajeno sin roles autorizados', () => {
      authServiceMock.username.mockReturnValue('otroUsuario');
      authServiceMock.hasAnyRole.mockReturnValue(false);

      expect(component.puedeEliminar(comentarioMock)).toBe(false);
    });

    it('debería mostrar las acciones de modificar y eliminar para el autor', () => {
      authServiceMock.username.mockReturnValue('usuario1');

      expect(component.accionesVisibles(comentarioMock)).toEqual([
        {
          id: 'MODIFICAR',
          titulo: 'Modificar comentario',
          icono: 'bi bi-pencil',
          clase: 'btn-outline-info'
        },
        {
          id: 'ELIMINAR',
          titulo: 'Eliminar comentario',
          icono: 'bi bi-trash',
          clase: 'btn-outline-danger'
        }
      ]);
    });

    it('debería mostrar solamente eliminar para un moderador que no es autor', () => {
      authServiceMock.username.mockReturnValue('otroUsuario');
      authServiceMock.hasAnyRole.mockReturnValue(true);

      expect(component.accionesVisibles(comentarioMock)).toEqual([
        {
          id: 'ELIMINAR',
          titulo: 'Eliminar comentario',
          icono: 'bi bi-trash',
          clase: 'btn-outline-danger'
        }
      ]);
    });

    it('no debería mostrar acciones para un usuario sin permisos', () => {
      authServiceMock.username.mockReturnValue('otroUsuario');
      authServiceMock.hasAnyRole.mockReturnValue(false);

      expect(component.accionesVisibles(comentarioMock)).toEqual([]);
    });
  });

  describe('Publicación de comentarios', () => {
    beforeEach(() => {
      iniciar();
      authServiceMock.isLoggedIn.mockReturnValue(true);
    });

    it('debería crear un comentario con el contenido y el identificador del evento', () => {
      component.nuevoComentario.set('  Mi comentario  ');

      component.crearComentario();

      expect(comentarioServiceMock.crear).toHaveBeenCalledWith({
        eventoId: eventoMock.id,
        contenido: 'Mi comentario'
      });
    });

    it('debería limpiar el contenido después de publicar correctamente', () => {
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(component.nuevoComentario()).toBe('');
    });

    it('debería finalizar el estado de publicación después de publicar correctamente', () => {
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(component.publicando()).toBe(false);
    });

    it('debería volver a obtener los comentarios después de publicar', () => {
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(comentarioServiceMock.obtenerPorEventoId).toHaveBeenCalledWith(1);
    });

    it('no debería publicar un comentario vacío', () => {
      component.nuevoComentario.set('   ');

      component.crearComentario();

      expect(comentarioServiceMock.crear).not.toHaveBeenCalled();
    });

    it('no debería publicar un comentario que supere los 1000 caracteres', () => {
      component.nuevoComentario.set('A'.repeat(1001));

      component.crearComentario();

      expect(comentarioServiceMock.crear).not.toHaveBeenCalled();
    });

    it('debería permitir publicar un comentario de 1000 caracteres', () => {
      component.nuevoComentario.set('A'.repeat(1000));

      component.crearComentario();

      expect(comentarioServiceMock.crear).toHaveBeenCalledOnce();
    });

    it('no debería publicar si el usuario no está autenticado', () => {
      authServiceMock.isLoggedIn.mockReturnValue(false);
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(comentarioServiceMock.crear).not.toHaveBeenCalled();
    });

    it('no debería publicar si no existe un evento cargado', () => {
      component.evento.set(null);
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(comentarioServiceMock.crear).not.toHaveBeenCalled();
    });

    it('debería mostrar un error cuando falla la publicación', () => {
      comentarioServiceMock.crear.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(component.errorPublicacion()).toBe(
        'No se pudo publicar el comentario.'
      );
    });

    it('debería finalizar el estado de publicación cuando ocurre un error', () => {
      comentarioServiceMock.crear.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(component.publicando()).toBe(false);
    });

    it('debería limpiar el error anterior antes de publicar', () => {
      component.errorPublicacion.set('Error anterior');
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(component.errorPublicacion()).toBeNull();
    });

    it('debería ignorar la respuesta si no existe un evento', () => {
      component.evento.set(null);
      component.nuevoComentario.set('Mi comentario');

      component.crearComentario();

      expect(comentarioServiceMock.crear).not.toHaveBeenCalled();
    });
  });

  describe('Edición de comentarios', () => {
    it('debería iniciar la edición del comentario seleccionado', () => {
      component.iniciarEdicion(comentarioMock);

      expect(component.comentarioEditandoId()).toBe(comentarioMock.id);
      expect(component.contenidoEdicion()).toBe(comentarioMock.contenido);
    });

    it('debería limpiar el error anterior al iniciar una edición', () => {
      component.errorEdicion.set('Error anterior');

      component.iniciarEdicion(comentarioMock);

      expect(component.errorEdicion()).toBeNull();
    });

    it('debería cancelar la edición del comentario', () => {
      component.iniciarEdicion(comentarioMock);

      component.cancelarEdicion();

      expect(component.comentarioEditandoId()).toBeNull();
      expect(component.contenidoEdicion()).toBe('');
      expect(component.errorEdicion()).toBeNull();
    });

    it('no debería guardar un comentario vacío', () => {
      component.contenidoEdicion.set('   ');

      component.guardarEdicion(comentarioMock);

      expect(comentarioServiceMock.modificar).not.toHaveBeenCalled();
      expect(component.errorEdicion()).toBe(
        'El comentario debe tener entre 1 y 1000 caracteres.'
      );
    });

    it('no debería guardar un comentario que supere los 1000 caracteres', () => {
      component.contenidoEdicion.set('A'.repeat(1001));

      component.guardarEdicion(comentarioMock);

      expect(comentarioServiceMock.modificar).not.toHaveBeenCalled();
      expect(component.errorEdicion()).toBe(
        'El comentario debe tener entre 1 y 1000 caracteres.'
      );
    });

    it('debería permitir guardar un comentario de 1000 caracteres', () => {
      component.contenidoEdicion.set('A'.repeat(1000));

      component.guardarEdicion(comentarioMock);

      expect(comentarioServiceMock.modificar).toHaveBeenCalledOnce();
    });

    it('debería modificar el comentario con su identificador y contenido', () => {
      component.contenidoEdicion.set('  Comentario corregido  ');

      component.guardarEdicion(comentarioMock);

      expect(comentarioServiceMock.modificar).toHaveBeenCalledWith({
        comentarioId: comentarioMock.id,
        contenido: 'Comentario corregido'
      });
    });

    it('debería actualizar el comentario en la lista cuando la modificación es exitosa', () => {
      component.comentarios.set([comentarioMock]);
      component.contenidoEdicion.set('Comentario actualizado');

      component.guardarEdicion(comentarioMock);

      expect(component.comentarios()).toEqual([comentarioActualizado]);
    });

    it('debería finalizar el estado de edición cuando la modificación es exitosa', () => {
      component.iniciarEdicion(comentarioMock);

      component.guardarEdicion(comentarioMock);

      expect(component.guardandoEdicion()).toBe(false);
    });

    it('debería cancelar la edición después de guardar correctamente', () => {
      component.iniciarEdicion(comentarioMock);

      component.guardarEdicion(comentarioMock);

      expect(component.comentarioEditandoId()).toBeNull();
      expect(component.contenidoEdicion()).toBe('');
    });

    it('debería mantener los demás comentarios al actualizar uno', () => {
      const otroComentario: ComentarioResponse = {
        ...comentarioMock,
        id: 20,
        contenido: 'Otro comentario'
      };

      component.comentarios.set([comentarioMock, otroComentario]);
      component.contenidoEdicion.set('Comentario actualizado');

      component.guardarEdicion(comentarioMock);

      expect(component.comentarios()).toEqual([
        comentarioActualizado,
        otroComentario
      ]);
    });

    it('debería mostrar un error cuando falla la modificación', () => {
      comentarioServiceMock.modificar.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.contenidoEdicion.set('Comentario actualizado');

      component.guardarEdicion(comentarioMock);

      expect(component.errorEdicion()).toBe(
        'No se pudo modificar el comentario.'
      );
    });

    it('debería finalizar el estado de edición cuando ocurre un error', () => {
      comentarioServiceMock.modificar.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.contenidoEdicion.set('Comentario actualizado');

      component.guardarEdicion(comentarioMock);

      expect(component.guardandoEdicion()).toBe(false);
    });

    it('debería limpiar el error anterior antes de modificar', () => {
      component.errorEdicion.set('Error anterior');
      component.contenidoEdicion.set('Comentario actualizado');

      component.guardarEdicion(comentarioMock);

      expect(component.errorEdicion()).toBeNull();
    });
  });

  describe('Eliminación de comentarios', () => {
    it('debería eliminar un comentario cuando el usuario confirma', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.comentarios.set([comentarioMock]);

      component.eliminarComentario(comentarioMock);

      expect(comentarioServiceMock.eliminar).toHaveBeenCalledWith(
        comentarioMock.id
      );
    });

    it('debería solicitar confirmación antes de eliminar', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.eliminarComentario(comentarioMock);

      expect(confirmSpy).toHaveBeenCalledWith(
        '¿Estás seguro de que deseas eliminar este comentario?'
      );
    });

    it('no debería eliminar cuando el usuario cancela', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(false);

      component.eliminarComentario(comentarioMock);

      expect(comentarioServiceMock.eliminar).not.toHaveBeenCalled();
    });

    it('debería establecer el identificador mientras elimina', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      const respuestaPendiente = new Subject<void>();
      comentarioServiceMock.eliminar.mockReturnValueOnce(respuestaPendiente);

      component.eliminarComentario(comentarioMock);

      expect(component.eliminandoId()).toBe(comentarioMock.id);

      respuestaPendiente.next();
      respuestaPendiente.complete();
    });

    it('debería quitar el comentario de la lista cuando la eliminación es exitosa', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.comentarios.set([comentarioMock]);

      component.eliminarComentario(comentarioMock);

      expect(component.comentarios()).toEqual([]);
    });

    it('debería conservar los demás comentarios al eliminar uno', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      const otroComentario: ComentarioResponse = {
        ...comentarioMock,
        id: 20
      };

      component.comentarios.set([comentarioMock, otroComentario]);

      component.eliminarComentario(comentarioMock);

      expect(component.comentarios()).toEqual([otroComentario]);
    });

    it('debería limpiar el identificador de eliminación después de eliminar', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.eliminarComentario(comentarioMock);

      expect(component.eliminandoId()).toBeNull();
    });

    it('debería limpiar el identificador cuando falla la eliminación', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      comentarioServiceMock.eliminar.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.eliminarComentario(comentarioMock);

      expect(component.eliminandoId()).toBeNull();
    });

    it('debería conservar los comentarios cuando falla la eliminación', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      comentarioServiceMock.eliminar.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.comentarios.set([comentarioMock]);

      component.eliminarComentario(comentarioMock);

      expect(component.comentarios()).toEqual([comentarioMock]);
    });
  });

  describe('Ejecución de acciones', () => {
    it('debería iniciar la edición al ejecutar la acción MODIFICAR', () => {
      component.ejecutar('MODIFICAR', comentarioMock);

      expect(component.comentarioEditandoId()).toBe(comentarioMock.id);
      expect(component.contenidoEdicion()).toBe(comentarioMock.contenido);
    });

    it('debería ejecutar la eliminación al ejecutar la acción ELIMINAR', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.ejecutar('ELIMINAR', comentarioMock);

      expect(confirmSpy).toHaveBeenCalledOnce();
      expect(comentarioServiceMock.eliminar).toHaveBeenCalledWith(
        comentarioMock.id
      );
    });

    it('no debería ejecutar ninguna acción para un identificador desconocido', () => {
      component.ejecutar('DESCONOCIDA', comentarioMock);

      expect(component.comentarioEditandoId()).toBeNull();
      expect(comentarioServiceMock.eliminar).not.toHaveBeenCalled();
    });
  });

  describe('Renderizado de la plantilla', () => {
    it('debería mostrar el indicador de carga del evento', () => {
      const respuestaPendiente = new Subject<EventoResponse>();

      eventoServiceMock.obtenerActivoPorId.mockReturnValue(
        respuestaPendiente.asObservable()
      );

      iniciar();

      expect(component.cargando()).toBe(true);

      expect(
        fixture.nativeElement.querySelector('.spinner-border')
      ).not.toBeNull();

      respuestaPendiente.next(eventoMock);
      respuestaPendiente.complete();

      fixture.detectChanges();

      expect(component.cargando()).toBe(false);
    });

    it('debería mostrar el título del evento', () => {
      iniciar();

      expect(
        fixture.nativeElement.querySelector('.evt-title').textContent.trim()
      ).toBe(eventoMock.titulo);
    });

    it('debería mostrar la información del organizador', () => {
      iniciar();

      expect(fixture.nativeElement.textContent).toContain('organizador');
    });

    it('debería mostrar el estado activo del evento', () => {
      iniciar();

      expect(
        fixture.nativeElement.querySelector('.evt-estado.activo')
      ).not.toBeNull();
    });

    it('debería mostrar el estado inactivo del evento', () => {
      eventoServiceMock.obtenerActivoPorId.mockReturnValueOnce(
        of({
          ...eventoMock,
          isActive: false
        })
      );

      iniciar();

      expect(
        fixture.nativeElement.querySelector('.evt-estado.inactivo')
      ).not.toBeNull();

      expect(
        fixture.nativeElement.querySelector('.evt-badge')
      ).not.toBeNull();
    });

    it('debería mostrar el mensaje cuando no existen comentarios', () => {
      comentarioServiceMock.obtenerPorEventoId.mockReturnValueOnce(
        of({ content: [] })
      );

      iniciar();

      expect(fixture.nativeElement.textContent).toContain(
        'Este evento todavía no tiene comentarios.'
      );
    });

    it('debería mostrar los comentarios recibidos', () => {
      iniciar();

      expect(
        fixture.nativeElement.querySelector('.det-comentario-texto').textContent.trim()
      ).toBe(comentarioMock.contenido);
    });

    it('debería mostrar el nombre del autor del comentario', () => {
      iniciar();

      expect(fixture.nativeElement.textContent).toContain('usuario1');
    });

    it('debería mostrar la indicación editado cuando las fechas son diferentes', () => {
      comentarioServiceMock.obtenerPorEventoId.mockReturnValueOnce(
        of({
          content: [{
            ...comentarioMock,
            fechaModificacion: '2026-12-06T10:00:00'
          }]
        })
      );

      iniciar();

      expect(fixture.nativeElement.textContent).toContain('(editado)');
    });

    it('debería mostrar el formulario de publicación para usuarios autenticados', () => {
      authServiceMock.isLoggedIn.mockReturnValue(true);

      iniciar();

      expect(
        fixture.nativeElement.querySelector(
          '.det-nuevo textarea'
        )
      ).not.toBeNull();
    });

    it('debería mostrar el mensaje de inicio de sesión para usuarios no autenticados', () => {
      iniciar();

      expect(fixture.nativeElement.textContent).toContain(
        'Debes iniciar sesión'
      );
    });

    it('debería mostrar el enlace para volver a eventos', () => {
      iniciar();

      const enlace = fixture.nativeElement.querySelector('.det-volver');

      expect(enlace.getAttribute('href')).toBe('/eventos');
    });
  });
});
