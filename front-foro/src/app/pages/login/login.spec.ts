import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { Login } from './login';
import { AuthService } from '../../services/auth.service';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let router: Router;

  let authMock: {
    login: ReturnType<typeof vi.fn>;
  };

  const credenciales = { username: 'admin', password: '1234' };

  const llenarFormulario = () => component.form.setValue(credenciales);

  beforeEach(async () => {
    authMock = {
      login: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: authMock },
        provideRouter([])
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });

  describe('validación del formulario', () => {
    it('no debería iniciar sesión si el formulario es inválido', () => {
      component.enviar();

      expect(component.form.invalid).toBe(true);
      expect(component.form.controls.username.touched).toBe(true);
      expect(component.form.controls.password.touched).toBe(true);
      expect(authMock.login).not.toHaveBeenCalled();
      expect(component.cargando()).toBe(false);
    });


    it('debería indicar que un campo es inválido cuando está vacío y marcado como touched', () => {
      component.form.controls.username.markAsTouched();

      expect(component.invalido('username')).toBe(true);
    });


    it('no debería indicar que un campo es inválido si no ha sido tocado ni modificado', () => {
      expect(component.invalido('username')).toBe(false);
    });


    it('no debería indicar que un campo es inválido si está tocado pero tiene valor', () => {
      component.form.controls.username.setValue('admin');
      component.form.controls.username.markAsTouched();

      expect(component.invalido('username')).toBe(false);
    });
  });

  describe('inicio de sesión', () => {
    it('debería llamar a auth.login con los valores del formulario', () => {
      authMock.login.mockReturnValue(of({}));
      llenarFormulario();

      component.enviar();

      expect(authMock.login).toHaveBeenCalledTimes(1);
      expect(authMock.login).toHaveBeenCalledWith(credenciales);
    });

    
    it('debería navegar a /inicio cuando el login es exitoso', () => {
      authMock.login.mockReturnValue(of({}));
      llenarFormulario();

      component.enviar();

      expect(router.navigate).toHaveBeenCalledWith(['/inicio']);
      expect(component.error()).toBeNull();
    });

    
    it('debería marcar cargando mientras espera la respuesta', () => {
      authMock.login.mockReturnValue(new Subject()); // nunca emite
      llenarFormulario();

      component.enviar();
      fixture.detectChanges();

      expect(component.cargando()).toBe(true);
      const boton: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(boton.disabled).toBe(true);
    });

    
    it('debería limpiar un error previo al volver a enviar', () => {
      component.error.set('Error anterior');
      authMock.login.mockReturnValue(new Subject());
      llenarFormulario();

      component.enviar();

      expect(component.error()).toBeNull();
    });


    it('debería llamar a enviar() cuando se envía el formulario desde la plantilla', () => {
      const espia = vi.spyOn(component, 'enviar');
      const form: HTMLFormElement = fixture.nativeElement.querySelector('form');

      form.dispatchEvent(new Event('submit'));

      expect(espia).toHaveBeenCalledTimes(1);
    });

  });

  describe('errores del login', () => {
    const fallarCon = (error: HttpErrorResponse) => {
      authMock.login.mockReturnValue(throwError(() => error));
      llenarFormulario();
      component.enviar();
      fixture.detectChanges();
    };
    
    it('debería mostrar mensaje de conexión cuando status es 0', () => {
      fallarCon(new HttpErrorResponse({ status: 0 }));

      expect(component.error()).toBe('No se pudo conectar con el servidor.');
      expect(component.cargando()).toBe(false);
      expect(router.navigate).not.toHaveBeenCalled();
    });


    it('debería mostrar el primer error de la lista "errores" si existe', () => {
      fallarCon(new HttpErrorResponse({
        status: 400,
        error: { errores: ['Credenciales inválidas', 'Otro error'] }
      }));

      expect(component.error()).toBe('Credenciales inválidas');
    });


    it('debería mostrar "mensaje" si no hay lista de errores', () => {
      fallarCon(new HttpErrorResponse({
        status: 401,
        error: { mensaje: 'Usuario bloqueado' }
      }));

      expect(component.error()).toBe('Usuario bloqueado');
    });


    it('debería mostrar el mensaje genérico si el error no trae información', () => {
      fallarCon(new HttpErrorResponse({ status: 500 }));

      expect(component.error()).toBe('Error al iniciar sesión.');
    });

    
    it('debería mostrar el error en la plantilla', () => {
      fallarCon(new HttpErrorResponse({ status: 0 }));

      const alerta: HTMLElement = fixture.nativeElement.querySelector('.alert-danger');
      expect(alerta.textContent).toContain('No se pudo conectar con el servidor.');
    });
  });

});