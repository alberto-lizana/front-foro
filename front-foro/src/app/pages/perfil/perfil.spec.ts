
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Perfil } from './perfil';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioResponse } from '../../interfaces/usuario-response';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;
  let component: Perfil;

  let perfilSubject: Subject<UsuarioResponse>;

  const usuarioService = {
    obtenerPerfil: vi.fn(),
    modificar: vi.fn(),
  };

  const perfilBase = {
    id: 1,
    username: 'alberto123',
    email: 'alberto@correo.cl',
    nombre: 'Alberto',
    appat: 'Lizana',
    isActive: true,
    asignacionesRoles: [
      {
        id: 1,
        rol: {
          nombre: 'ROLE_USUARIO',
        },
      },
      {
        id: 2,
        rol: {
          nombre: 'ROLE_ADMINISTRADOR',
        },
      },
    ],
  } as UsuarioResponse;

  beforeEach(async () => {
    vi.clearAllMocks();

    perfilSubject = new Subject<UsuarioResponse>();

    usuarioService.obtenerPerfil.mockReturnValue(
      perfilSubject.asObservable()
    );

    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        {
          provide: UsuarioService,
          useValue: usuarioService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function cargarPerfil(
    datos: UsuarioResponse = perfilBase
  ): void {
    perfilSubject.next(datos);
    fixture.detectChanges();
  }

  // CREACIÓN E INICIALIZACIÓN

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debería llamar al servicio para obtener el perfil al inicializarse', () => {
    expect(usuarioService.obtenerPerfil).toHaveBeenCalled();
  });

  it('debería iniciar con el estado de carga activado', () => {
    expect(component.cargando()).toBe(true);
  });

  it('debería iniciar sin un usuario cargado', () => {
    expect(component.usuario()).toBe(null);
  });

  it('debería iniciar sin errores', () => {
    expect(component.error()).toBe(null);
  });

  it('debería iniciar sin mensajes de éxito', () => {
    expect(component.mensaje()).toBe(null);
  });

  it('debería iniciar con el estado de guardado desactivado', () => {
    expect(component.guardando()).toBe(false);
  });

  // CARGA DEL PERFIL

  it('debería guardar los datos del usuario recibidos del servicio', () => {
    cargarPerfil();

    expect(component.usuario()).toEqual(perfilBase);
  });

  it('debería completar el formulario con los datos del usuario', () => {
    cargarPerfil();

    expect(component.form.getRawValue()).toEqual({
      nombre: 'Alberto',
      appat: 'Lizana',
    });
  });

  it('debería desactivar la carga cuando recibe el perfil correctamente', () => {
    cargarPerfil();

    expect(component.cargando()).toBe(false);
  });

  it('debería mostrar un error cuando falla la carga del perfil', () => {
    perfilSubject.error(new Error('Error de servidor'));

    expect(component.error()).toBe('No se pudo obtener el perfil.');
  });

  it('debería desactivar la carga cuando falla la obtención del perfil', () => {
    perfilSubject.error(new Error('Error de servidor'));

    expect(component.cargando()).toBe(false);
  });

  // VALIDACIONES DEL FORMULARIO

  it('debería iniciar con el formulario inválido', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('debería validar el formulario con datos correctos', () => {
    component.form.setValue({
      nombre: 'Alberto',
      appat: 'Lizana',
    });

    expect(component.form.valid).toBe(true);
  });

  it('debería invalidar el nombre cuando está vacío', () => {
    component.form.controls.nombre.setValue('');

    expect(component.form.controls.nombre.hasError('required')).toBe(true);
  });

  it('debería invalidar el nombre cuando tiene menos de 3 caracteres', () => {
    component.form.controls.nombre.setValue('Al');

    expect(component.form.controls.nombre.hasError('minlength')).toBe(true);
  });

  it('debería invalidar el nombre cuando supera los 50 caracteres', () => {
    component.form.controls.nombre.setValue('A'.repeat(51));

    expect(component.form.controls.nombre.hasError('maxlength')).toBe(true);
  });

  it('debería invalidar el apellido cuando está vacío', () => {
    component.form.controls.appat.setValue('');

    expect(component.form.controls.appat.hasError('required')).toBe(true);
  });

  it('debería invalidar el apellido cuando tiene menos de 3 caracteres', () => {
    component.form.controls.appat.setValue('Li');

    expect(component.form.controls.appat.hasError('minlength')).toBe(true);
  });

  it('debería invalidar el apellido cuando supera los 50 caracteres', () => {
    component.form.controls.appat.setValue('A'.repeat(51));

    expect(component.form.controls.appat.hasError('maxlength')).toBe(true);
  });

  // MÉTODO guardar(): VALIDACIONES PREVIAS

  it('no debería llamar al servicio cuando el formulario es inválido', () => {
    cargarPerfil();

    component.form.controls.nombre.setValue('');

    component.guardar();

    expect(usuarioService.modificar).not.toHaveBeenCalled();
  });

  it('debería marcar todos los campos como tocados cuando el formulario es inválido', () => {
    cargarPerfil();

    component.form.controls.nombre.setValue('');

    component.guardar();

    expect(component.form.touched).toBe(true);
  });

  it('no debería guardar cuando ya existe una operación de guardado en curso', () => {
    cargarPerfil();

    component.guardando.set(true);
    component.guardar();

    expect(usuarioService.modificar).not.toHaveBeenCalled();
  });

  it('no debería guardar cuando no existe un usuario cargado', () => {
    component.form.setValue({
      nombre: 'Alberto Nuevo',
      appat: 'Lizana',
    });

    component.guardar();

    expect(usuarioService.modificar).not.toHaveBeenCalled();
  });

  // DETECCIÓN DE CAMBIOS

  it('debería mostrar un mensaje cuando no hay cambios para guardar', () => {
    cargarPerfil();

    component.guardar();

    expect(component.mensaje()).toBe('No hay cambios para guardar.');
  });

  it('debería limpiar el error cuando no hay cambios para guardar', () => {
    cargarPerfil();

    component.error.set('Error anterior');
    component.guardar();

    expect(component.error()).toBe(null);
  });

  it('debería considerar que no hay cambios cuando los valores solo tienen espacios adicionales', () => {
    cargarPerfil();

    component.form.setValue({
      nombre: ' Alberto ',
      appat: ' Lizana ',
    });

    component.guardar();

    expect(usuarioService.modificar).not.toHaveBeenCalled();
    expect(component.mensaje()).toBe('No hay cambios para guardar.');
  });

  // ENVÍO DE MODIFICACIONES

  it('debería enviar solamente el nombre cuando cambia ese campo', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    }));

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(usuarioService.modificar).toHaveBeenCalledWith({
      nombre: 'Alberto Nuevo',
      appat: null,
    });
  });

  it('debería enviar solamente el apellido cuando cambia ese campo', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      appat: 'Pérez',
    }));

    component.form.controls.appat.setValue('Pérez');
    component.guardar();

    expect(usuarioService.modificar).toHaveBeenCalledWith({
      nombre: null,
      appat: 'Pérez',
    });
  });

  it('debería enviar ambos campos cuando los dos cambian', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
      appat: 'Pérez',
    }));

    component.form.setValue({
      nombre: 'Alberto Nuevo',
      appat: 'Pérez',
    });

    component.guardar();

    expect(usuarioService.modificar).toHaveBeenCalledWith({
      nombre: 'Alberto Nuevo',
      appat: 'Pérez',
    });
  });

  it('debería eliminar los espacios al inicio y al final de los valores enviados', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    }));

    component.form.controls.nombre.setValue('  Alberto Nuevo  ');
    component.guardar();

    expect(usuarioService.modificar).toHaveBeenCalledWith({
      nombre: 'Alberto Nuevo',
      appat: null,
    });
  });

  it('debería activar el estado de guardado al enviar los cambios', () => {
    cargarPerfil();

    const respuesta = new Subject<UsuarioResponse>();
    usuarioService.modificar.mockReturnValue(respuesta.asObservable());

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.guardando()).toBe(true);

    respuesta.next({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    });
    respuesta.complete();
  });

  it('debería limpiar los mensajes anteriores al iniciar el guardado', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    }));

    component.error.set('Error anterior');
    component.mensaje.set('Mensaje anterior');

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.error()).toBe(null);
    expect(component.mensaje()).toBe('Perfil actualizado correctamente.');
  });

  // RESPUESTA EXITOSA

  it('debería actualizar los datos del usuario con la respuesta del servicio', () => {
    cargarPerfil();

    const respuesta = {
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    };

    usuarioService.modificar.mockReturnValue(of(respuesta));

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.usuario()).toEqual(respuesta);
  });

  it('debería actualizar el formulario con los datos recibidos del servicio', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
      appat: 'Pérez',
    }));

    component.form.setValue({
      nombre: 'Alberto Nuevo',
      appat: 'Pérez',
    });

    component.guardar();

    expect(component.form.getRawValue()).toEqual({
      nombre: 'Alberto Nuevo',
      appat: 'Pérez',
    });
  });

  it('debería desactivar el estado de guardado después de una respuesta exitosa', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    }));

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.guardando()).toBe(false);
  });

  it('debería mostrar el mensaje de actualización exitosa', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(of({
      ...perfilBase,
      nombre: 'Alberto Nuevo',
    }));

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.mensaje()).toBe('Perfil actualizado correctamente.');
  });

  // MANEJO DE ERRORES AL MODIFICAR

  it('debería mostrar un mensaje específico cuando el servidor responde 403', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(
      throwError(() => ({
        status: 403,
        error: {},
      }))
    );

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.error()).toBe(
      'No tienes permiso para modificar el perfil.'
    );
  });

  it('debería mostrar el mensaje entregado por el servidor ante otro error', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(
      throwError(() => ({
        status: 400,
        error: {
          mensaje: 'El nombre no es válido.',
        },
      }))
    );

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.error()).toBe('El nombre no es válido.');
  });

  it('debería mostrar un mensaje genérico cuando el servidor no entrega detalles', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(
      throwError(() => ({
        status: 500,
        error: {},
      }))
    );

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.error()).toBe('No se pudo actualizar el perfil.');
  });

  it('debería desactivar el estado de guardado cuando ocurre un error', () => {
    cargarPerfil();

    usuarioService.modificar.mockReturnValue(
      throwError(() => ({
        status: 500,
        error: {},
      }))
    );

    component.form.controls.nombre.setValue('Alberto Nuevo');
    component.guardar();

    expect(component.guardando()).toBe(false);
  });

  // TEMPLATE: ESTADO DE CARGA

  it('debería mostrar el indicador de carga mientras obtiene el perfil', () => {
    const texto = fixture.nativeElement.textContent;

    expect(texto).toContain('Cargando perfil...');
  });

  it('no debería mostrar los datos del perfil mientras está cargando', () => {
    const formulario = fixture.nativeElement.querySelector('form');

    expect(formulario).toBeNull();
  });

  // TEMPLATE: PERFIL CARGADO

  it('debería mostrar el username del usuario', () => {
    cargarPerfil();

    expect(fixture.nativeElement.textContent).toContain('alberto123');
  });

  it('debería mostrar el correo electrónico del usuario', () => {
    cargarPerfil();

    expect(fixture.nativeElement.textContent).toContain('alberto@correo.cl');
  });

  it('debería mostrar el estado Activo cuando el usuario está activo', () => {
    cargarPerfil();

    expect(fixture.nativeElement.textContent).toContain('Activo');
  });

  it('debería mostrar el estado Inactivo cuando el usuario no está activo', () => {
    cargarPerfil({
      ...perfilBase,
      isActive: false,
    });

    expect(fixture.nativeElement.textContent).toContain('Inactivo');
  });

  it('debería aplicar la clase per-inactivo cuando el usuario está inactivo', () => {
    cargarPerfil({
      ...perfilBase,
      isActive: false,
    });

    const contenedor = fixture.nativeElement.querySelector('.per-wrap');

    expect(contenedor.classList.contains('per-inactivo')).toBe(true);
  });

  it('debería mostrar la inicial del username en el avatar', () => {
    cargarPerfil();

    const avatar = fixture.nativeElement.querySelector('.per-avatar');

    expect(avatar.textContent.trim()).toBe('A');
  });

  // TEMPLATE: FORMULARIO

  it('debería mostrar los dos campos editables', () => {
    cargarPerfil();

    const inputs = fixture.nativeElement.querySelectorAll('form input');

    expect(inputs.length).toBe(2);
  });

  it('debería mostrar el botón Guardar cambios', () => {
    cargarPerfil();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Guardar cambios');
  });

  it('debería deshabilitar el botón cuando el formulario es inválido', () => {
    cargarPerfil();

    component.form.controls.nombre.setValue('');
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(true);
  });

  it('debería deshabilitar el botón mientras se guardan los cambios', () => {
    cargarPerfil();

    component.guardando.set(true);
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(true);
  });

  it('debería mostrar el mensaje de éxito en el template', () => {
    cargarPerfil();

    component.mensaje.set('Perfil actualizado correctamente.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Perfil actualizado correctamente.'
    );
  });

  it('debería mostrar el mensaje de error en el template', () => {
    cargarPerfil();

    component.error.set('No se pudo actualizar el perfil.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'No se pudo actualizar el perfil.'
    );
  });

  // TEMPLATE: ROLES

  it('debería mostrar los roles asignados al usuario sin el prefijo ROLE_', () => {
    cargarPerfil();

    const roles = fixture.nativeElement.querySelectorAll('.per-rol');

    expect(roles.length).toBe(2);
    expect(roles[0].textContent.trim()).toBe('USUARIO');
    expect(roles[1].textContent.trim()).toBe('ADMINISTRADOR');
  });

  it('debería mostrar el mensaje de error cuando no se pudo cargar el usuario', () => {
    perfilSubject.error(new Error('Error de servidor'));
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-danger');

    expect(alerta).toBeTruthy();
    expect(alerta.textContent).toContain('No se pudo obtener el perfil.');
  });
});
