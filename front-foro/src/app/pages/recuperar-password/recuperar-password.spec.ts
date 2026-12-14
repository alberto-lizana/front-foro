
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RecuperarPassword } from './recuperar-password';
import { AuthService } from '../../services/auth.service';

describe('RecuperarPassword', () => {
  let fixture: ComponentFixture<RecuperarPassword>;
  let component: RecuperarPassword;
  let router: Router;

  const authService = {
    recuperarPassword: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [RecuperarPassword],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RecuperarPassword);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.recuperarForm.setValue({
      email: 'alberto@correo.cl',
    });
  }

  // CREACIÓN E INICIALIZACIÓN

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debería iniciar con el formulario inválido', () => {
    expect(component.recuperarForm.invalid).toBe(true);
  });

  it('debería iniciar con el estado de carga desactivado', () => {
    expect(component.cargando()).toBe(false);
  });

  it('debería iniciar sin mensaje de error', () => {
    expect(component.mensajeError()).toBe('');
  });

  it('debería iniciar sin un código de recuperación', () => {
    expect(component.codigo()).toBe(null);
  });

  // VALIDACIONES

  it('debería invalidar el correo cuando está vacío', () => {
    component.recuperarForm.controls.email.setValue('');

    expect(
      component.recuperarForm.controls.email.hasError('required')
    ).toBe(true);
  });

  it('debería invalidar el correo cuando tiene un formato incorrecto', () => {
    component.recuperarForm.controls.email.setValue('correo-invalido');

    expect(
      component.recuperarForm.controls.email.hasError('email')
    ).toBe(true);
  });

  it('debería aceptar un correo válido', () => {
    component.recuperarForm.controls.email.setValue('usuario@correo.cl');

    expect(component.recuperarForm.controls.email.valid).toBe(true);
  });

  it('debería considerar válido el formulario con un correo correcto', () => {
    completarFormulario();

    expect(component.recuperarForm.valid).toBe(true);
  });

  // MÉTODO solicitarCodigo()

  it('no debería llamar al servicio cuando el formulario es inválido', () => {
    component.solicitarCodigo();

    expect(authService.recuperarPassword).not.toHaveBeenCalled();
  });

  it('debería marcar el formulario como tocado cuando es inválido', () => {
    component.solicitarCodigo();

    expect(component.recuperarForm.touched).toBe(true);
  });

  it('debería activar el estado de carga al solicitar el código', () => {
    const respuesta = new Subject<{ codigoString: string }>();
    authService.recuperarPassword.mockReturnValue(respuesta.asObservable());

    completarFormulario();
    component.solicitarCodigo();

    expect(component.cargando()).toBe(true);

    respuesta.next({ codigoString: '123456' });
    respuesta.complete();
  });

  it('debería llamar al servicio con el correo del formulario', () => {
    authService.recuperarPassword.mockReturnValue(
      of({ codigoString: '123456' })
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(authService.recuperarPassword).toHaveBeenCalledWith({
      email: 'alberto@correo.cl',
    });
  });

  it('debería guardar el código recibido del servicio', () => {
    authService.recuperarPassword.mockReturnValue(
      of({ codigoString: '123456' })
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(component.codigo()).toBe('123456');
  });

  it('debería desactivar la carga cuando recibe una respuesta exitosa', () => {
    authService.recuperarPassword.mockReturnValue(
      of({ codigoString: '123456' })
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(component.cargando()).toBe(false);
  });

  it('debería limpiar el mensaje de error antes de solicitar el código', () => {
    authService.recuperarPassword.mockReturnValue(
      of({ codigoString: '123456' })
    );

    component.mensajeError.set('Error anterior');
    completarFormulario();
    component.solicitarCodigo();

    expect(component.mensajeError()).toBe('');
  });

  // MANEJO DE ERRORES

  it('debería mostrar un mensaje de conexión cuando ocurre un error de estado 0', () => {
    authService.recuperarPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(component.mensajeError()).toBe(
      'No se pudo conectar con el servidor.'
    );
  });

  it('debería mostrar un mensaje cuando no existe un usuario con ese correo', () => {
    authService.recuperarPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404 }))
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(component.mensajeError()).toBe(
      'No existe un usuario con ese correo.'
    );
  });

  it('debería desactivar la carga cuando ocurre un error', () => {
    authService.recuperarPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(component.cargando()).toBe(false);
  });

  it('no debería guardar un código cuando ocurre un error', () => {
    authService.recuperarPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404 }))
    );

    completarFormulario();
    component.solicitarCodigo();

    expect(component.codigo()).toBe(null);
  });

  // MÉTODO continuar()

  it('debería navegar a la ruta de restablecimiento', () => {
    completarFormulario();

    component.continuar();

    expect(router.navigate).toHaveBeenCalledWith(
      ['/restablecer'],
      {
        queryParams: {
          email: 'alberto@correo.cl',
        },
      }
    );
  });

  it('debería enviar el correo actual como parámetro de consulta', () => {
    component.recuperarForm.controls.email.setValue('otro@correo.cl');

    component.continuar();

    expect(router.navigate).toHaveBeenCalledWith(
      ['/restablecer'],
      {
        queryParams: {
          email: 'otro@correo.cl',
        },
      }
    );
  });

  // TEMPLATE

  it('debería mostrar el título Recuperar contraseña', () => {
    const titulo = fixture.nativeElement.querySelector('h2');

    expect(titulo.textContent).toContain('Recuperar contraseña');
  });

  it('debería mostrar el campo de correo electrónico', () => {
    const input = fixture.nativeElement.querySelector('input[type="email"]');

    expect(input).toBeTruthy();
  });

  it('debería mostrar el botón Obtener código inicialmente', () => {
    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Obtener código');
  });

  it('debería deshabilitar el botón cuando el formulario es inválido', () => {
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(true);
  });

  it('debería habilitar el botón cuando el correo es válido y no está cargando', () => {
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
    component.mensajeError.set('No existe un usuario con ese correo.');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-danger');

    expect(alerta).toBeTruthy();
    expect(alerta.textContent).toContain(
      'No existe un usuario con ese correo.'
    );
  });

  it('debería mostrar el código cuando la solicitud es exitosa', () => {
    component.codigo.set('123456');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-success');

    expect(alerta).toBeTruthy();
    expect(alerta.textContent).toContain('123456');
  });

  it('debería mostrar el tiempo de vencimiento del código', () => {
    component.codigo.set('123456');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-success');

    expect(alerta.textContent).toContain('Vence en 10 minutos.');
  });

  it('debería mostrar el botón Continuar cuando existe un código', () => {
    component.codigo.set('123456');
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="button"]');

    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Continuar');
  });

  it('debería ocultar el formulario cuando existe un código', () => {
    component.codigo.set('123456');
    fixture.detectChanges();

    const formulario = fixture.nativeElement.querySelector('form');

    expect(formulario).toBeNull();
  });

  it('debería ocultar el botón Continuar cuando todavía no existe un código', () => {
    component.codigo.set(null);
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="button"]');

    expect(boton).toBeNull();
  });

  it('debería mostrar el enlace para volver al login', () => {
    const enlace = fixture.nativeElement.querySelector('a[routerLink="/login"]');

    expect(enlace).toBeTruthy();
    expect(enlace.textContent).toContain('Volver al login');
  });
});
