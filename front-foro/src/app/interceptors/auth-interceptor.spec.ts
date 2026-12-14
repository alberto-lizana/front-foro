import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { authInterceptor } from './auth-interceptor';
import { AuthService } from '../services/auth.service';
import { environment } from '../../environments/environment';

describe('AuthInterceptor', () => {
  let authService: {
    token: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  let next: HttpHandlerFn;

  const urlProducto = `${environment.apiUrl}/producto/obtener-todos`;
  const urlLogin = `${environment.apiUrl}/login`;

  const ejecutar = (req: HttpRequest<unknown>) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  const peticionEnviada = () => vi.mocked(next).mock.calls[0][0];

  const fallarCon = (status: number) => {
    const error = new HttpErrorResponse({ status });
    next = vi.fn(() => throwError(() => error)) as HttpHandlerFn;
    return error;
  };

  beforeEach(() => {
    authService = {
      token: vi.fn(),
      logout: vi.fn()
    };

    next = vi.fn(() => of(new HttpResponse({ status: 200 }))) as HttpHandlerFn;

    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: authService }]
    });
  });

  describe('manejo del token', () => {
    it('debe agregar el token JWT cuando la petición es a la API propia y no es login', async () => {
      authService.token.mockReturnValue('token123');

      await firstValueFrom(ejecutar(new HttpRequest('GET', urlProducto)));

      expect(peticionEnviada().headers.get('Authorization')).toBe('Bearer token123');
    });


    it('no debe agregar el token cuando no existe una sesión', async () => {
      authService.token.mockReturnValue(null);
      const request = new HttpRequest('GET', urlProducto);

      await firstValueFrom(ejecutar(request));

      expect(peticionEnviada().headers.has('Authorization')).toBe(false);
      expect(peticionEnviada()).toBe(request);
    });


    it('no debe agregar el token cuando el token es una cadena vacía', async () => {
      authService.token.mockReturnValue('');

      await firstValueFrom(ejecutar(new HttpRequest('GET', urlProducto)));

      expect(peticionEnviada().headers.has('Authorization')).toBe(false);
    });


    it('no debe agregar el token cuando la petición es a una API externa', async () => {
      authService.token.mockReturnValue('token123');
      const request = new HttpRequest('GET', 'https://api-externa.com/productos');

      await firstValueFrom(ejecutar(request));

      expect(peticionEnviada().headers.has('Authorization')).toBe(false);
      expect(peticionEnviada()).toBe(request);
    });


    it('no debe agregar el token cuando la petición corresponde al login', async () => {
      authService.token.mockReturnValue('token123');
      const request = new HttpRequest('POST', urlLogin, null);

      await firstValueFrom(ejecutar(request));

      expect(peticionEnviada().headers.has('Authorization')).toBe(false);
      expect(peticionEnviada()).toBe(request);
    });


    it('debe devolver la respuesta que entrega next', async () => {
      authService.token.mockReturnValue('token123');

      const respuesta = await firstValueFrom(
        ejecutar(new HttpRequest('GET', urlProducto))
      );

      expect(respuesta).toBeInstanceOf(HttpResponse);
      expect((respuesta as HttpResponse<unknown>).status).toBe(200);
    });
  });


  describe('manejo de errores', () => {
    it('debe cerrar la sesión cuando recibe un 401 en una petición distinta al login', async () => {
      authService.token.mockReturnValue('token123');
      const error = fallarCon(401);

      await expect(
        firstValueFrom(ejecutar(new HttpRequest('GET', urlProducto)))
      ).rejects.toBe(error);

      expect(authService.logout).toHaveBeenCalledTimes(1);
    });


    it('no debe cerrar la sesión cuando recibe un 401 en el login', async () => {
      authService.token.mockReturnValue(null);
      const error = fallarCon(401);

      await expect(
        firstValueFrom(ejecutar(new HttpRequest('POST', urlLogin, null)))
      ).rejects.toBe(error);

      expect(authService.logout).not.toHaveBeenCalled();
    });


    it.each([0, 403, 404, 500])('debe propagar el error %i sin cerrar la sesión', async (status) => {
        authService.token.mockReturnValue('token123');
        const error = fallarCon(status);

        await expect(
          firstValueFrom(ejecutar(new HttpRequest('GET', urlProducto)))
        ).rejects.toBe(error);

        expect(authService.logout).not.toHaveBeenCalled();
      }
    );


    it('debe propagar el mismo error del 401 después de cerrar la sesión', async () => {
      authService.token.mockReturnValue('token123');
      const error = fallarCon(401);

      await expect(
        firstValueFrom(ejecutar(new HttpRequest('GET', urlProducto)))
      ).rejects.toBe(error);
    });


    it('cierra la sesión con un 401 incluso en una API externa (comportamiento actual)', async () => {
      authService.token.mockReturnValue('token123');
      fallarCon(401);

      await expect(
        firstValueFrom(ejecutar(new HttpRequest('GET', 'https://api-externa.com/productos')))
      ).rejects.toBeInstanceOf(HttpErrorResponse);

      expect(authService.logout).toHaveBeenCalledTimes(1);
    });
  });
});