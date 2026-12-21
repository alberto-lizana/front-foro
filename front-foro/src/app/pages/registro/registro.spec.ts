import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Registro } from './registro';
import { UsuarioService } from '../../services/usuario.service';

describe('Registro', () => {
  let fixture: ComponentFixture<Registro>;
  let component: Registro;

  const usuarioService = {
    crear: vi.fn(),
  };

  const datosValidos = {
    nombre: 'Alberto',
    appat: 'Lizana',
    email: 'alberto@correo.cl',
    username: 'alberto123',
    password: '123456789.Aa',
    confirmar: '123456789.Aa',
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [Registro],
      providers: [
        provideRouter([]),
        { provide: UsuarioService, useValue: usuarioService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.form.setValue(datosValidos);
  }

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debería inicializar el formulario con todos sus campos', () => {
    expect(component.form.controls.nombre).toBeTruthy();
    expect(component.form.controls.appat).toBeTruthy();
    expect(component.form.controls.email).toBeTruthy();
    expect(component.form.controls.username).toBeTruthy();
    expect(component.form.controls.password).toBeTruthy();
    expect(component.form.controls.confirmar).toBeTruthy();
  });

  it('debería iniciar con el formulario inválido', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('debería considerar válido el formulario con datos correctos', () => {
    completarFormulario();

    expect(component.form.valid).toBe(true);
  });

  it('debería invalidar el nombre cuando está vacío', () => {
    component.form.controls.nombre.setValue('');

    expect(component.form.controls.nombre.hasError('required')).toBe(true);
  });

  it('debería invalidar el nombre cuando supera los 50 caracteres', () => {
    component.form.controls.nombre.setValue('A'.repeat(51));

    expect(component.form.controls.nombre.hasError('maxlength')).toBe(true);
  });

  it('debería invalidar el apellido cuando está vacío', () => {
    component.form.controls.appat.setValue('');

    expect(component.form.controls.appat.hasError('required')).toBe(true);
  });

  it('debería invalidar el apellido cuando supera los 50 caracteres', () => {
    component.form.controls.appat.setValue('A'.repeat(51));

    expect(component.form.controls.appat.hasError('maxlength')).toBe(true);
  });

  it('debería invalidar el correo cuando está vacío', () => {
    component.form.controls.email.setValue('');

    expect(component.form.controls.email.hasError('required')).toBe(true);
  });

  it('debería invalidar un correo con formato incorrecto', () => {
    component.form.controls.email.setValue('correo-invalido');

    expect(component.form.controls.email.hasError('email')).toBe(true);
  });

  it('debería invalidar el correo cuando supera los 250 caracteres', () => {
    component.form.controls.email.setValue(`${'a'.repeat(241)}@correo.cl`);

    expect(component.form.controls.email.hasError('maxlength')).toBe(true);
  });

  it('debería invalidar el usuario cuando está vacío', () => {
    component.form.controls.username.setValue('');

    expect(component.form.controls.username.hasError('required')).toBe(true);
  });

  it('debería invalidar el usuario cuando supera los 255 caracteres', () => {
    component.form.controls.username.setValue('A'.repeat(256));

    expect(component.form.controls.username.hasError('maxlength')).toBe(true);
  });

  it('debería invalidar la contraseña cuando está vacía', () => {
    component.form.controls.password.setValue('');

    expect(component.form.controls.password.hasError('required')).toBe(true);
  });

  it('debería invalidar la contraseña cuando tiene menos de 6 caracteres', () => {
    component.form.controls.password.setValue('12345');

    expect(component.form.controls.password.hasError('minlength')).toBe(true);
  });

  it('debería invalidar la confirmación cuando está vacía', () => {
    component.form.controls.confirmar.setValue('');

    expect(component.form.controls.confirmar.hasError('required')).toBe(true);
  });

  it('debería validar que ambas contraseñas coincidan', () => {
    completarFormulario();

    expect(component.form.hasError('noCoinciden')).toBe(false);
  });

  it('debería invalidar el formulario cuando las contraseñas no coinciden', () => {
    component.form.patchValue({
      password: '123456789.Aa',
      confirmar: '654321.Aaasdas',
    });

    expect(component.form.hasError('noCoinciden')).toBe(true);
    expect(component.form.invalid).toBe(true);
  });

  it('debería volver válido el formulario cuando se corrige la confirmación', () => {
    component.form.patchValue({
      password: '123456789.Aa',
      confirmar: '654321',
    });

    component.form.controls.confirmar.setValue('123456789.Aa');

    expect(component.form.hasError('noCoinciden')).toBe(false);
  });

  it('debería retornar false cuando el campo es válido', () => {
    completarFormulario();

    expect(component.invalido('nombre')).toBe(false);
  });

  it('debería retornar false cuando el campo es inválido pero no ha sido tocado ni modificado', () => {
    expect(component.invalido('nombre')).toBe(false);
  });

  it('debería retornar true cuando el campo inválido ha sido tocado', () => {
    const control = component.form.controls.nombre;
    control.markAsTouched();

    expect(component.invalido('nombre')).toBe(true);
  });

  it('debería retornar true cuando el campo inválido ha sido modificado', () => {
    const control = component.form.controls.nombre;
    control.markAsDirty();

    expect(component.invalido('nombre')).toBe(true);
  });

  it('no debería llamar al servicio cuando el formulario es inválido', () => {
    component.enviar();

    expect(usuarioService.crear).not.toHaveBeenCalled();
  });

  it('debería marcar todos los campos como tocados cuando el formulario es inválido', () => {
    component.enviar();

    expect(component.form.touched).toBe(true);
  });

  it('debería activar el estado de carga al enviar el formulario válido', () => {
    const respuesta = new Subject<void>();
    usuarioService.crear.mockReturnValue(respuesta.asObservable());

    completarFormulario();
    component.enviar();

    expect(component.cargando()).toBe(true);

    respuesta.next();
    respuesta.complete();
  });

  it('debería llamar al servicio con los datos del formulario', () => {
    usuarioService.crear.mockReturnValue(of({}));

    completarFormulario();
    component.enviar();

    expect(usuarioService.crear).toHaveBeenCalledWith({
      nombre: 'Alberto',
      appat: 'Lizana',
      email: 'alberto@correo.cl',
      username: 'alberto123',
      password: '123456789.Aa',
    });
  });

  it('no debería enviar el campo confirmar al servicio', () => {
    usuarioService.crear.mockReturnValue(of({}));

    completarFormulario();
    component.enviar();

    const datosEnviados = usuarioService.crear.mock.calls[0][0];

    expect(datosEnviados).not.toHaveProperty('confirmar');
  });

  it('debería activar el estado de éxito cuando el registro termina correctamente', () => {
    usuarioService.crear.mockReturnValue(of({}));

    completarFormulario();
    component.enviar();

    expect(component.exito()).toBe(true);
  });

  it('debería desactivar la carga cuando el registro termina correctamente', () => {
    usuarioService.crear.mockReturnValue(of({}));

    completarFormulario();
    component.enviar();

    expect(component.cargando()).toBe(false);
  });

  it('debería limpiar el error anterior al enviar el formulario', () => {
    usuarioService.crear.mockReturnValue(of({}));

    component.error.set('Error anterior');
    completarFormulario();
    component.enviar();

    expect(component.error()).toBe(null);
  });

  it('debería mostrar un mensaje de conexión cuando ocurre un error de estado 0', () => {
    usuarioService.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 }))
    );

    completarFormulario();
    component.enviar();

    expect(component.error()).toBe('No se pudo conectar con el servidor.');
  });

  it('debería mostrar los errores del servidor cuando vienen en un arreglo', () => {
    usuarioService.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: {
          errores: ['El correo ya existe.', 'El usuario ya existe.'],
        },
      }))
    );

    completarFormulario();
    component.enviar();

    expect(component.error()).toBe(
      'El correo ya existe. El usuario ya existe.'
    );
  });

  it('debería mostrar el mensaje del servidor cuando no vienen errores en un arreglo', () => {
    usuarioService.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 400,
        error: {
          mensaje: 'El correo ya está registrado.',
        },
      }))
    );

    completarFormulario();
    component.enviar();

    expect(component.error()).toBe('El correo ya está registrado.');
  });

  it('debería mostrar el mensaje genérico cuando el servidor no entrega detalles', () => {
    usuarioService.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 500,
        error: {},
      }))
    );

    completarFormulario();
    component.enviar();

    expect(component.error()).toBe('No se pudo crear la cuenta.');
  });

  it('debería desactivar la carga cuando ocurre un error', () => {
    usuarioService.crear.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    completarFormulario();
    component.enviar();

    expect(component.cargando()).toBe(false);
  });

  it('debería mostrar el título de creación de cuenta', () => {
    const titulo = fixture.nativeElement.querySelector('h1');

    expect(titulo.textContent).toContain('Crear cuenta');
  });

  it('debería mostrar los campos del formulario', () => {
    const inputs = fixture.nativeElement.querySelectorAll('input');

    expect(inputs.length).toBe(6);
  });

  it('debería mostrar el botón para registrarse', () => {
    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton).toBeTruthy();
    expect(boton.textContent).toContain('Registrarme');
  });

  it('debería deshabilitar el botón mientras se está cargando', () => {
    component.cargando.set(true);
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(boton.disabled).toBe(true);
  });

  it('debería mostrar el mensaje de éxito cuando la cuenta se crea', () => {
    component.exito.set(true);
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-success');

    expect(alerta).toBeTruthy();
    expect(alerta.textContent).toContain('¡Cuenta creada con éxito!');
  });

  it('debería mostrar el enlace para iniciar sesión después del registro exitoso', () => {
    component.exito.set(true);
    fixture.detectChanges();

    const enlace = fixture.nativeElement.querySelector('a[routerLink="/login"]');

    expect(enlace).toBeTruthy();
    expect(enlace.textContent).toContain('Ir a iniciar sesión');
  });

  it('debería mostrar el mensaje de error cuando existe un error', () => {
    component.error.set('No se pudo crear la cuenta.');
    fixture.detectChanges();

    const alerta = fixture.nativeElement.querySelector('.alert-danger');

    expect(alerta).toBeTruthy();
    expect(alerta.textContent).toContain('No se pudo crear la cuenta.');
  });
});
