
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { Layout } from './layout';
import { AuthService } from '../../services/auth.service';

describe('Layout', () => {

  let fixture: ComponentFixture<Layout>;
  let component: Layout;

  let autenticado: ReturnType<typeof signal<boolean>>;
  let nombreUsuario: ReturnType<typeof signal<string>>;

  let authMock: {
    isLoggedIn: ReturnType<typeof vi.fn>;
    username: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {

    autenticado = signal(false);
    nombreUsuario = signal('usuarioTest');

    authMock = {
      isLoggedIn: vi.fn(() => autenticado()),
      username: vi.fn(() => nombreUsuario()),
      logout: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Layout],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Layout);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });


  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
  });


  it('debería mostrar las opciones de acceso cuando el usuario no está autenticado', () => {

    const elemento = fixture.nativeElement as HTMLElement;

    expect(component.autenticado()).toBe(false);

    expect(elemento.querySelector('a[routerLink="/login"]')).toBeTruthy();
    expect(elemento.querySelector('a[routerLink="/registro"]')).toBeTruthy();

    expect(elemento.querySelector('a[routerLink="/perfil"]')).toBeNull();

    expect(elemento.querySelector('.navbar-text')).toBeNull();

    expect(
      elemento.querySelector('button.btn-outline-light')
    ).toBeNull();
  });

  it('debería mostrar las opciones de usuario cuando está autenticado', () => {

    autenticado.set(true);
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(component.autenticado()).toBe(true);

    expect(elemento.querySelector('a[routerLink="/perfil"]')).toBeTruthy();

    expect(elemento.querySelector('.navbar-text')?.textContent)
      .toContain('usuarioTest');

    expect(
      elemento.querySelector('button.btn-outline-light')
    ).toBeTruthy();

    expect(elemento.querySelector('a[routerLink="/login"]')).toBeNull();
    expect(elemento.querySelector('a[routerLink="/registro"]')).toBeNull();
  });

  it('debería actualizar el estado de autenticación cuando cambia el servicio', () => {

    autenticado.set(true);
    fixture.detectChanges();

    expect(component.autenticado()).toBe(true);

    autenticado.set(false);
    fixture.detectChanges();

    expect(component.autenticado()).toBe(false);

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('a[routerLink="/perfil"]')).toBeNull();
    expect(elemento.querySelector('a[routerLink="/login"]')).toBeTruthy();
  });


  it('debería iniciar con el menú cerrado', () => {

    const elemento = fixture.nativeElement as HTMLElement;
    const menu = elemento.querySelector('.navbar-collapse');

    expect(component.menuAbierto()).toBe(false);

    expect(menu?.classList.contains('collapse')).toBe(true);
    expect(menu?.classList.contains('show')).toBe(false);
  });

  it('debería abrir el menú al hacer clic en el botón responsive', () => {

    const elemento = fixture.nativeElement as HTMLElement;

    const boton = elemento.querySelector(
      '.navbar-toggler'
    ) as HTMLButtonElement;

    boton.click();
    fixture.detectChanges();

    const menu = elemento.querySelector('.navbar-collapse');

    expect(component.menuAbierto()).toBe(true);

    expect(menu?.classList.contains('collapse')).toBe(false);
    expect(menu?.classList.contains('show')).toBe(true);
  });

  it('debería cerrar el menú al hacer clic nuevamente en el botón responsive', () => {

    const elemento = fixture.nativeElement as HTMLElement;

    const boton = elemento.querySelector(
      '.navbar-toggler'
    ) as HTMLButtonElement;

    boton.click();
    fixture.detectChanges();

    boton.click();
    fixture.detectChanges();

    const menu = elemento.querySelector('.navbar-collapse');

    expect(component.menuAbierto()).toBe(false);

    expect(menu?.classList.contains('collapse')).toBe(true);
    expect(menu?.classList.contains('show')).toBe(false);
  });


  it('debería ejecutar logout al hacer clic en cerrar sesión', () => {

    autenticado.set(true);
    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    const boton = elemento.querySelector(
      'button.btn-outline-light'
    ) as HTMLButtonElement;

    expect(boton).toBeTruthy();

    boton.click();

    expect(authMock.logout).toHaveBeenCalledTimes(1);
  });

});
