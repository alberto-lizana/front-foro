import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting,HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { ROLES } from '../interfaces/roles';
import { environment } from '../../environments/environment';
import { LoginRequest } from '../interfaces/login-request';
import { RecuperarPasswordRequest } from '../interfaces/recuperar-password-request';
import { RestablecerPasswordRequest } from '../interfaces/restablecer-password-request';
import { AuthService, decodeJwt } from './auth.service';

describe('AuthService', () => {

  let httpMock: HttpTestingController;

  let router: {
    navigate: ReturnType<typeof vi.fn>;
  };


  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();

    router = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: router }
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe decodificar correctamente un token JWT válido', () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN],
      exp: Math.floor(Date.now() / 1000) + 3600
    });

    const resultado = decodeJwt(token);

    expect(resultado?.sub).toBe('usuario123');
    expect(resultado?.authorities).toEqual([ROLES.ADMIN]);
  });


  it('debe retornar null cuando el token es null', () => {
    expect(decodeJwt(null)).toBeNull();
  });


  it('debe retornar null cuando el token está mal formado', () => {
    expect(decodeJwt('token-invalido')).toBeNull();
  });

  
  it('debe obtener el username desde el JWT', () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN],
      exp: Math.floor(Date.now() / 1000) + 3600
    });

    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    expect(service.username()).toBe('usuario123');
  });


  it('debe retornar null en username cuando no existe un token', () => {
    service = TestBed.inject(AuthService);

    expect(service.username()).toBeNull();
  });
  

  it('debe obtener los roles del usuario desde el JWT', () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN, ROLES.MODERADOR],
      exp: Math.floor(Date.now() / 1000) + 3600
    });

    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    expect(service.roles()).toEqual([ROLES.ADMIN, ROLES.MODERADOR]);
  });


  it('debe retornar un arreglo vacío cuando no existe un token', () => {
    service = TestBed.inject(AuthService);

    expect(service.roles()).toEqual([]);
  });


  it('debe retornar true cuando el token no ha expirado', () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN, ROLES.MODERADOR],
      exp: Math.floor(Date.now() / 1000) + 3600
    });

    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    expect(service.isLoggedIn()).toBe(true);
  });


  it('debe retornar false cuando el token ha expirado', () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN],
      exp: Math.floor(Date.now() / 1000) - 3600
    });

    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    expect(service.isLoggedIn()).toBe(false);
  });


  it('debe cerrar la sesión, eliminar el token y navegar al login', () => {
    
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.USUARIO],
      exp: Math.floor(Date.now() / 1000) + 3600
    });

    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    service.logout();

    expect(service.isLoggedIn()).toBe(false); // Indica que _token = null
    expect(localStorage.getItem('token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });


  it("debe retornar true si el usuario tiene al menos uno de los roles proporcionados", () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN, ROLES.MODERADOR],
      exp: Math.floor(Date.now() / 1000) + 3600
    });
    
    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    expect(service.hasAnyRole(ROLES.ADMIN)).toBe(true);
    expect(service.hasAnyRole(ROLES.MODERADOR)).toBe(true);
    expect(service.hasAnyRole(ROLES.ADMIN, ROLES.USUARIO)).toBe(true);
    expect(service.hasAnyRole(ROLES.USUARIO)).toBe(false);
  });


  it("debe retornar false si el usuario tiene roles no existentes", () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: ['ROLE_GALAN', 'ROLE_DIOSITO'],
      exp: Math.floor(Date.now() / 1000) + 3600
    });
    
    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);

    Object.values(ROLES).forEach((rol) => {
      expect(service.hasAnyRole(rol)).toBe(false);
    });
  });


  it("debe retornar true si el usuario es administrador", () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.ADMIN],
      exp: Math.floor(Date.now() / 1000) + 3600
    });
    
    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);
    
    expect(service.esAdmin()).toBe(true);
  });


  it("debe retornar false si el usuario no es administrador", () => {
    const token = crearToken({
      sub: 'usuario123',
      authorities: [ROLES.USUARIO],
      exp: Math.floor(Date.now() / 1000) + 3600
    });
    
    localStorage.setItem('token', token);
    service = TestBed.inject(AuthService);
    
    expect(service.esAdmin()).toBe(false);
  });


  it('debe realizar una petición POST para iniciar sesion con las credenciales y almacenar el token recibido en localStorage', () => {

    service = TestBed.inject(AuthService);

    const credenciales: LoginRequest = {
      username: 'usuario123',
      password: '123456'
    };

    service.login(credenciales).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/api/auth/login`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(credenciales);

    const respuesta = {
      token: crearToken({
        sub: 'usuario123',
        authorities: [ROLES.USUARIO],
        exp: Math.floor(Date.now() / 1000) + 3600
      })
    };

    req.flush(respuesta, { status: 200, statusText: 'OK' });

    expect(localStorage.getItem('token')).toBe(respuesta.token);
    expect(service.token()).toBe(respuesta.token);
  });


  it('debe realizar una petición POST al endpoint de recuperarPassword y "recibir" un codigo de respuesta', () => {
    service = TestBed.inject(AuthService);

    const request: RecuperarPasswordRequest = {
      email: 'usuario123@gmail.com'
    };

    service.recuperarPassword(request).subscribe((response) => {
      expect(response.codigoString).toBe('123456');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/api/auth/recuperar`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush(
      { codigoString: '123456' },
      { status: 200, statusText: 'OK' }
    );
  });


  it('debe realizar una petición POST con los datos requeridos para restablecerPassword', () => {
    service = TestBed.inject(AuthService);

    const request: RestablecerPasswordRequest = {
      email: 'usuario123@gmail.com',
      codigo: '123456',
      nuevaPassword: 'newPassword123.'
    }

    service.restablecerPassword(request).subscribe() 

    const req = httpMock.expectOne(`${environment.apiUrl}/api/auth/restablecer`);
    
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush(null, { status: 200, statusText: 'OK' });
  });
});

function crearToken(payload: object): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const cuerpo = btoa(JSON.stringify(payload));
  const firma = 'firma-ficticia';

  return `${header}.${cuerpo}.${firma}`;
}
/*
  toBe(): compara valores individuales.
  toEqual(): compara estructuras y contenido, como arreglos y objetos.
  toBeNull(): comprueba que el resultado sea null.
*/