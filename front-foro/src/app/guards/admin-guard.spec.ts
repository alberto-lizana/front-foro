
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { adminGuard } from './admin-guard';
import { AuthService } from '../services/auth.service';

describe('adminGuard', () => {

  let router: Router;

  let authMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    esAdmin: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {

    TestBed.resetTestingModule();

    authMock = {
      isLoggedIn: vi.fn(),
      esAdmin: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authMock
        }
      ]
    });

    router = TestBed.inject(Router);
  });

  it('debería permitir el acceso cuando el usuario está autenticado y es administrador', () => {

    authMock.isLoggedIn.mockReturnValue(true);
    authMock.esAdmin.mockReturnValue(true);

    const resultado = TestBed.runInInjectionContext(() =>
      adminGuard({} as any, {} as any)
    );

    expect(resultado).toBe(true);

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);
    expect(authMock.esAdmin).toHaveBeenCalledTimes(1);
  });

  it('debería redirigir a inicio cuando el usuario no está autenticado', () => {

    authMock.isLoggedIn.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() =>
      adminGuard({} as any, {} as any)
    );

    expect(resultado).not.toBe(true);

    expect(router.serializeUrl(resultado as any)).toBe('/inicio');

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);

    expect(authMock.esAdmin).not.toHaveBeenCalled();
  });

  it('debería redirigir a inicio cuando el usuario está autenticado pero no es administrador', () => {

    authMock.isLoggedIn.mockReturnValue(true);
    authMock.esAdmin.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() =>
      adminGuard({} as any, {} as any)
    );

    expect(resultado).not.toBe(true);

    expect(router.serializeUrl(resultado as any)).toBe('/inicio');

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);
    expect(authMock.esAdmin).toHaveBeenCalledTimes(1);
  });

});
