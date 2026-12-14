
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { ComentarioService } from './comentario.service';
import { environment } from '../../environments/environment';

import { ComentarioResponse } from '../interfaces/comentario-response';
import { ComentarioCrearRequest } from '../interfaces/comentario-crear-request';
import { ComentarioModificarRequest } from '../interfaces/comentario-modificar-request';
import { PageSpring } from '../interfaces/pagina';

describe('ComentarioService', () => {

  let service: ComentarioService;
  let httpMock: HttpTestingController;

  const url = `${environment.apiUrl}/api/comentario`;

  const comentarioRespuesta = {} as ComentarioResponse;

  const paginaRespuesta = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    size: 10,
    number: 0,
    first: true,
    last: true,
    empty: true
  } as PageSpring<ComentarioResponse>;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        ComentarioService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ComentarioService);
    httpMock = TestBed.inject(HttpTestingController);

  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería obtener todos los comentarios con los parámetros de paginación predeterminados', () => {

    service.obtenerTodos().subscribe();

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    expect(req.request.method).toBe('GET');

    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('10');

    req.flush(paginaRespuesta);
  });

  it('debería obtener todos los comentarios con parámetros de paginación personalizados', () => {

    service.obtenerTodos(2, 5).subscribe();

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    expect(req.request.method).toBe('GET');

    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('size')).toBe('5');

    req.flush(paginaRespuesta);
  });

  it('debería devolver la página de comentarios recibida del servidor', () => {

    let respuesta: PageSpring<ComentarioResponse> | undefined;

    service.obtenerTodos().subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    req.flush(paginaRespuesta);

    expect(respuesta).toEqual(paginaRespuesta);
  });

  it('debería obtener un comentario por su identificador', () => {

    const id = 15;

    service.obtenerPorId(id).subscribe();

    const req = httpMock.expectOne(`${url}/obtener-${id}`);

    expect(req.request.method).toBe('GET');

    req.flush(comentarioRespuesta);
  });

  it('debería devolver el comentario recibido del servidor', () => {

    let respuesta: ComentarioResponse | undefined;

    service.obtenerPorId(15).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/obtener-15`);

    req.flush(comentarioRespuesta);

    expect(respuesta).toEqual(comentarioRespuesta);
  });

  it('debería obtener los comentarios de un evento con paginación predeterminada', () => {

    const eventoId = 8;

    service.obtenerPorEventoId(eventoId).subscribe();

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-por-evento-${eventoId}`
    );

    expect(req.request.method).toBe('GET');

    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('10');

    req.flush(paginaRespuesta);
  });

  it('debería obtener los comentarios de un evento con paginación personalizada', () => {

    const eventoId = 8;

    service.obtenerPorEventoId(eventoId, 3, 5).subscribe();

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-por-evento-${eventoId}`
    );

    expect(req.request.method).toBe('GET');

    expect(req.request.params.get('page')).toBe('3');
    expect(req.request.params.get('size')).toBe('5');

    req.flush(paginaRespuesta);
  });

  it('debería crear un comentario enviando el request correspondiente', () => {

    const request = {} as ComentarioCrearRequest;

    service.crear(request).subscribe();

    const req = httpMock.expectOne(`${url}/crear`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(request);

    req.flush(comentarioRespuesta);
  });

  it('debería devolver el comentario creado por el servidor', () => {

    const request = {} as ComentarioCrearRequest;

    let respuesta: ComentarioResponse | undefined;

    service.crear(request).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/crear`);

    req.flush(comentarioRespuesta);

    expect(respuesta).toEqual(comentarioRespuesta);
  });

  it('debería modificar un comentario enviando el request correspondiente', () => {

    const request = {} as ComentarioModificarRequest;

    service.modificar(request).subscribe();

    const req = httpMock.expectOne(`${url}/modificar`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBe(request);

    req.flush(comentarioRespuesta);
  });

  it('debería devolver el comentario modificado por el servidor', () => {

    const request = {} as ComentarioModificarRequest;

    let respuesta: ComentarioResponse | undefined;

    service.modificar(request).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/modificar`);

    req.flush(comentarioRespuesta);

    expect(respuesta).toEqual(comentarioRespuesta);
  });

  it('debería eliminar un comentario por su identificador', () => {

    const id = 15;

    service.eliminar(id).subscribe();

    const req = httpMock.expectOne(`${url}/eliminar-${id}`);

    expect(req.request.method).toBe('DELETE');

    req.flush(null);
  });

});
