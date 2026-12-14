
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {

  let router: Router;

  let authMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {

    authMock = {
      isLoggedIn: vi.fn()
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

  it('debería permitir el acceso cuando el usuario está autenticado', () => {

    authMock.isLoggedIn.mockReturnValue(true);

    const resultado = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(resultado).toBe(true);

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);
  });

  it('debería redirigir a login cuando el usuario no está autenticado', () => {

    authMock.isLoggedIn.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() =>
      authGuard({} as any, {} as any)
    );

    expect(resultado).not.toBe(true);

    expect(router.serializeUrl(resultado as any)).toBe('/login');

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);
  });

});
