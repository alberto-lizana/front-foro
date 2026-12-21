import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RestablecerPassword } from './restablecer-password';
import { AuthService } from '../../services/auth.service';

describe('RestablecerPassword', () => {
  let fixture: ComponentFixture<RestablecerPassword>;
  let component: RestablecerPassword;
  let router: Router;

  const authService = {
    restablecerPassword: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [RestablecerPassword],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({
                email: 'alberto@correo.cl',
              }),
            },
          },
        },
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RestablecerPassword);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.restablecerForm.setValue({
      email: 'alberto@correo.cl',
      codigo: '123456',
      nuevaPassword: '123456789.Aa',
    });
  }

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debería inicializar el correo desde los parámetros de la URL', () => {
    expect(component.restablecerForm.controls.email.value).toBe(
      'alberto@correo.cl'
    );
  });

  it('debería iniciar con el formulario inválido', () => {
    expect(component.restablecerForm.invalid).toBe(true);
  });

  it('debería iniciar con el estado de carga desactivado', () => {
    expect(component.cargando()).toBe(false);
  });

  it('debería iniciar sin mensaje de error', () => {
    expect(component.mensajeError()).toBe('');
  });

  it('debería invalidar el correo cuando está vacío', () => {
    component.restablecerForm.controls.email.setValue('');

    expect(
      component.restablecerForm.controls.email.hasError('required')
    ).toBe(true);
  });

  it('debería invalidar el correo cuando tiene un formato incorrecto', () => {
    component.restablecerForm.controls.email.setValue('correo-invalido');

    expect(
      component.restablecerForm.controls.email.hasError('email')
    ).toBe(true);
  });

  it('debería aceptar un correo válido', () => {
    component.restablecerForm.controls.email.setValue('usuario@correo.cl');

    expect(component.restablecerForm.controls.email.valid).toBe(true);
  });

  it('debería invalidar el código cuando está vacío', () => {
    component.restablecerForm.controls.codigo.setValue('');

    expect(
      component.restablecerForm.controls.codigo.hasError('required')
    ).toBe(true);
  });

  it('debería invalidar el código cuando tiene menos de 6 dígitos', () => {
    component.restablecerForm.controls.codigo.setValue('12345');

    expect(
      component.restablecerForm.controls.codigo.hasError('pattern')
    ).toBe(true);
  });

  it('debería invalidar el código cuando tiene más de 6 dígitos', () => {
    component.restablecerForm.controls.codigo.setValue('1234567');

    expect(
      component.restablecerForm.controls.codigo.hasError('pattern')
    ).toBe(true);
  });

  it('debería invalidar el código cuando contiene letras', () => {
    component.restablecerForm.controls.codigo.setValue('12345a');

    expect(
      component.restablecerForm.controls.codigo.hasError('pattern')
    ).toBe(true);
  });

  it('debería aceptar un código de exactamente 6 dígitos', () => {
    component.restablecerForm.controls.codigo.setValue('123456');

    expect(component.restablecerForm.controls.codigo.valid).toBe(true);
  });

  it('debería invalidar la contraseña cuando está vacía', () => {
    component.restablecerForm.controls.nuevaPassword.setValue('');

    expect(
      component.restablecerForm.controls.nuevaPassword.hasError('required')
    ).toBe(true);
  });

  it('debería aceptar una nueva contraseña cuando contiene un valor', () => {
    component.restablecerForm.controls.nuevaPassword.setValue('123456789.Aa');

    expect(component.restablecerForm.controls.nuevaPassword.valid).toBe(true);
  });

  it('debería considerar válido el formulario cuando todos los datos son correctos', () => {
    completarFormulario();

    expect(component.restablecerForm.valid).toBe(true);
  });

  it('debería marcar todos los campos como tocados cuando el formulario es inválido', () => {
    component.restablecer();

    expect(component.restablecerForm.touched).toBe(true);
  });

  it('no debería llamar al servicio cuando el formulario es inválido', () => {
    component.restablecer();

    expect(authService.restablecerPassword).not.toHaveBeenCalled();
  });

  it('debería activar el estado de carga al enviar el formulario válido', () => {
    const respuesta = new Subject<void>();
    authService.restablecerPassword.mockReturnValue(respuesta.asObservable());

    completarFormulario();
    component.restablecer();

    expect(component.cargando()).toBe(true);

    respuesta.next();
    respuesta.complete();
  });

  it('debería llamar al servicio con los datos del formulario', () => {
    authService.restablecerPassword.mockReturnValue(of({}));

    completarFormulario();
    component.restablecer();

    expect(authService.restablecerPassword).toHaveBeenCalledWith({
      email: 'alberto@correo.cl',
      codigo: '123456',
      nuevaPassword: '123456789.Aa',
    });
  });

  it('debería redirigir al login cuando el cambio de contraseña es exitoso', () => {
    authService.restablecerPassword.mockReturnValue(of({}));

    completarFormulario();
    component.restablecer();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('no debería mostrar errores cuando el cambio de contraseña es exitoso', () => {
    authService.restablecerPassword.mockReturnValue(of({}));

    completarFormulario();
    component.restablecer();

    expect(component.mensajeError()).toBe('');
  });

  it('debería mostrar un mensaje de conexión cuando ocurre un error de estado 0', () => {
    authService.restablecerPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );

    completarFormulario();
    component.restablecer();

    expect(component.mensajeError()).toBe(
      'No se pudo conectar con el servidor.'
    );
  });

  it('debería mostrar el mensaje entregado por el servidor', () => {
    authService.restablecerPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: {
          message: 'El código ha expirado.',
        },
      }))
    );

    completarFormulario();
    component.restablecer();

    expect(component.mensajeError()).toBe('El código ha expirado.');
  });

  it('debería mostrar el mensaje genérico cuando el servidor no entrega detalles', () => {
    authService.restablecerPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: {},
      }))
    );

    completarFormulario();
    component.restablecer();

    expect(component.mensajeError()).toBe(
      'Código inválido o expirado.'
    );
  });

  it('debería desactivar la carga cuando ocurre un error', () => {
    authService.restablecerPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    completarFormulario();
    component.restablecer();

    expect(component.cargando()).toBe(false);
  });

  it('debería limpiar el mensaje de error al realizar un nuevo intento', () => {
    authService.restablecerPassword.mockReturnValue(of({}));

    component.mensajeError.set('Error anterior');
    completarFormulario();
    component.restablecer();

    expect(component.mensajeError()).toBe('');
  });

  it('debería mostrar el título Nueva contraseña', () => {
    const titulo = fixture.nativeElement.querySelector('h2');

    expect(titulo.textContent).toContain('Nueva contraseña');
  });

  it('debería mostrar los tres campos del formulario', () => {
    const inputs = fixture.nativeElement.querySelectorAll('input');

    expect(inputs.length).toBe(3);
  });

  it('debería mostrar el botón para cambiar la contraseña', () => {
    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Cambiar contraseña');
  });

  it('debería deshabilitar el botón cuando el formulario es inválido', () => {
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(true);
  });

  it('debería habilitar el botón cuando el formulario es válido y no está cargando', () => {
    completarFormulario();
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(false);
  });

  it('debería deshabilitar el botón mientras se está cargando', () => {
    completarFormulario();
    component.cargando.set(true);
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(true);
  });

  it('debería mostrar el mensaje de error cuando existe', () => {
    component.mensajeError.set('Código inválido o expirado.');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-danger');

    expect(alerta).toBeTruthy();
    expect(alerta.textContent).toContain('Código inválido o expirado.');
  });

  it('no debería mostrar la alerta cuando no existe un mensaje de error', () => {
    component.mensajeError.set('');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-danger');

    expect(alerta).toBeNull();
  });

  it('debería mostrar el enlace para volver al login', () => {
    const enlace = fixture.nativeElement.querySelector('a[routerLink="/login"]');

    expect(enlace).toBeTruthy();
    expect(enlace.textContent).toContain('Volver al login');
  });

  it('debería inicializar el correo vacío cuando no existe el parámetro email en la URL', async () => {
    TestBed.resetTestingModule();

    await TestBed.configureTestingModule({
      imports: [RestablecerPassword],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({}),
            },
          },
        },
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compileComponents();

    const nuevoFixture = TestBed.createComponent(RestablecerPassword);
    const nuevoComponente = nuevoFixture.componentInstance;

    expect(nuevoComponente.restablecerForm.controls.email.value).toBe('');
    expect(nuevoComponente.restablecerForm.controls.email.invalid).toBe(true);
  });
});
