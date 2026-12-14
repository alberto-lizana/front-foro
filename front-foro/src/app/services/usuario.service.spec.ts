
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { UsuarioService } from './usuario.service';
import { environment } from '../../environments/environment';

import { UsuarioRequest } from '../interfaces/usuario-request';
import { UsuarioResponse } from '../interfaces/usuario-response';
import { UsuarioModificarRequest } from '../interfaces/usuario-modificar-request';

describe('UsuarioService', () => {

  let service: UsuarioService;
  let httpMock: HttpTestingController;

  const url = `${environment.apiUrl}/api/usuario`;

  const usuarioRespuesta = {} as UsuarioResponse;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        UsuarioService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);

  });

  afterEach(() => {
    httpMock.verify();
  });

  // CREAR USUARIO

  it('debería crear un usuario enviando el request correspondiente', () => {

    const request = {} as UsuarioRequest;

    service.crear(request).subscribe();

    const req = httpMock.expectOne(`${url}/crear`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(request);

    req.flush(usuarioRespuesta);
  });

  it('debería devolver el usuario creado por el servidor', () => {

    const request = {} as UsuarioRequest;

    let respuesta: UsuarioResponse | undefined;

    service.crear(request).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/crear`);

    req.flush(usuarioRespuesta);

    expect(respuesta).toEqual(usuarioRespuesta);
  });

  // OBTENER TODOS

  it('debería obtener todos los usuarios', () => {

    const usuarios: UsuarioResponse[] = [];

    service.obtenerTodos().subscribe();

    const req = httpMock.expectOne(`${url}/obtener`);

    expect(req.request.method).toBe('GET');

    req.flush(usuarios);
  });

  it('debería devolver la lista de usuarios recibida del servidor', () => {

    const usuarios = [usuarioRespuesta];

    let respuesta: UsuarioResponse[] | undefined;

    service.obtenerTodos().subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/obtener`);

    req.flush(usuarios);

    expect(respuesta).toEqual(usuarios);
  });

  // OBTENER PERFIL

  it('debería obtener el perfil del usuario autenticado', () => {

    service.obtenerPerfil().subscribe();

    const req = httpMock.expectOne(`${url}/perfil`);

    expect(req.request.method).toBe('GET');

    req.flush(usuarioRespuesta);
  });

  it('debería devolver el perfil recibido del servidor', () => {

    let respuesta: UsuarioResponse | undefined;

    service.obtenerPerfil().subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/perfil`);

    req.flush(usuarioRespuesta);

    expect(respuesta).toEqual(usuarioRespuesta);
  });

  // MODIFICAR USUARIO

  it('debería modificar un usuario enviando el request correspondiente', () => {

    const request = {} as UsuarioModificarRequest;

    service.modificar(request).subscribe();

    const req = httpMock.expectOne(`${url}/modificar`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBe(request);

    req.flush(usuarioRespuesta);
  });

  it('debería devolver el usuario modificado por el servidor', () => {

    const request = {} as UsuarioModificarRequest;

    let respuesta: UsuarioResponse | undefined;

    service.modificar(request).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/modificar`);

    req.flush(usuarioRespuesta);

    expect(respuesta).toEqual(usuarioRespuesta);
  });

});
