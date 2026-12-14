
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { roleGuard } from './role-guard';
import { AuthService } from '../services/auth.service';

describe('roleGuard', () => {

  let router: Router;

  let authMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    hasAnyRole: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {

    authMock = {
      isLoggedIn: vi.fn(),
      hasAnyRole: vi.fn()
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

  it('debería permitir el acceso cuando el usuario está autenticado y tiene un rol permitido', () => {

    authMock.isLoggedIn.mockReturnValue(true);
    authMock.hasAnyRole.mockReturnValue(true);

    const guard = roleGuard('ROLE_ADMINISTRADOR');

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).toBe(true);

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);

    expect(authMock.hasAnyRole).toHaveBeenCalledTimes(1);
    expect(authMock.hasAnyRole).toHaveBeenCalledWith(
      'ROLE_ADMINISTRADOR'
    );
  });

  it('debería permitir el acceso cuando el usuario tiene alguno de los roles permitidos', () => {

    authMock.isLoggedIn.mockReturnValue(true);
    authMock.hasAnyRole.mockReturnValue(true);

    const guard = roleGuard(
      'ROLE_ADMINISTRADOR',
      'ROLE_GESTION_INVENTARIO'
    );

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).toBe(true);

    expect(authMock.hasAnyRole).toHaveBeenCalledWith(
      'ROLE_ADMINISTRADOR',
      'ROLE_GESTION_INVENTARIO'
    );
  });

  it('debería redirigir a inicio cuando el usuario no está autenticado', () => {

    authMock.isLoggedIn.mockReturnValue(false);

    const guard = roleGuard('ROLE_ADMINISTRADOR');

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).not.toBe(true);

    expect(router.serializeUrl(resultado as any)).toBe('/inicio');

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);

    // El operador && evita ejecutar hasAnyRole().
    expect(authMock.hasAnyRole).not.toHaveBeenCalled();
  });

  it('debería redirigir a inicio cuando el usuario no tiene ningún rol permitido', () => {

    authMock.isLoggedIn.mockReturnValue(true);
    authMock.hasAnyRole.mockReturnValue(false);

    const guard = roleGuard(
      'ROLE_ADMINISTRADOR',
      'ROLE_GESTION_INVENTARIO'
    );

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).not.toBe(true);

    expect(router.serializeUrl(resultado as any)).toBe('/inicio');

    expect(authMock.isLoggedIn).toHaveBeenCalledTimes(1);

    expect(authMock.hasAnyRole).toHaveBeenCalledTimes(1);

    expect(authMock.hasAnyRole).toHaveBeenCalledWith(
      'ROLE_ADMINISTRADOR',
      'ROLE_GESTION_INVENTARIO'
    );
  });

  it('debería funcionar cuando no se proporcionan roles permitidos', () => {

    authMock.isLoggedIn.mockReturnValue(true);
    authMock.hasAnyRole.mockReturnValue(false);

    const guard = roleGuard();

    const resultado = TestBed.runInInjectionContext(() =>
      guard({} as any, {} as any)
    );

    expect(resultado).not.toBe(true);

    expect(router.serializeUrl(resultado as any)).toBe('/inicio');

    expect(authMock.hasAnyRole).toHaveBeenCalledWith();
  });

});
