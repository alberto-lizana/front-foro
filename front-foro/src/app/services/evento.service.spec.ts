import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { EventoService } from './evento.service';

import { environment } from '../../environments/environment';

import { EventoResponse } from '../interfaces/evento-response';
import { EventoCrearRequest } from '../interfaces/evento-crear-request';
import { EventoModificarRequest } from '../interfaces/evento-modificar-request';
import { RegionesResponse } from '../interfaces/regiones-response';
import { PageSpring } from '../interfaces/pagina';
import { provideRouter } from '@angular/router';

describe('EventoService', () => {

  let service: EventoService;
  let httpMock: HttpTestingController;

  const url = `${environment.apiUrl}/api/evento`;

  const eventoRespuesta = {} as EventoResponse;

  const contenido: EventoResponse[] = [eventoRespuesta];

  const respuestaConPage = {
    content: contenido,
    page: {
      number: 2,
      size: 5,
      totalElements: 20,
      totalPages: 4
    }
  } as PageSpring<EventoResponse>;

  const respuestaConValoresAlternativos = {
    content: contenido,
    number: 3,
    size: 8,
    totalElements: 24,
    totalPages: 3
  } as PageSpring<EventoResponse>;

  const respuestaSinValoresDePaginacion = {
    content: contenido
  } as PageSpring<EventoResponse>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EventoService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });

    service = TestBed.inject(EventoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería obtener todos los eventos con los parámetros de paginación y ordenamiento', () => {

    service.obtenerTodos(2, 5).subscribe();

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('size')).toBe('5');
    expect(req.request.params.get('sort')).toBe('fechaCreacion,desc');

    req.flush(respuestaConPage);
  });

  it('debería transformar la respuesta utilizando las propiedades de page', () => {

    let respuesta: any;

    service.obtenerTodos(0, 10).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    req.flush(respuestaConPage);

    expect(respuesta).toEqual({
      contenido,
      paginaActual: 2,
      tamanio: 5,
      totalElementos: 20,
      totalPaginas: 4
    });
  });

  it('debería utilizar las propiedades alternativas cuando page no contiene los valores', () => {

    let respuesta: any;

    service.obtenerTodos(0, 10).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    req.flush(respuestaConValoresAlternativos);

    expect(respuesta).toEqual({
      contenido,
      paginaActual: 3,
      tamanio: 8,
      totalElementos: 24,
      totalPaginas: 3
    });
  });

  it('debería utilizar los valores predeterminados cuando faltan los datos de paginación', () => {

    let respuesta: any;

    service.obtenerTodos(0, 10).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos`
    );

    req.flush(respuestaSinValoresDePaginacion);

    expect(respuesta).toEqual({
      contenido,
      paginaActual: 0,
      tamanio: 10,
      totalElementos: contenido.length,
      totalPaginas: 1
    });
  });

  it('debería obtener todos los eventos activos con los parámetros de paginación y ordenamiento', () => {

    service.obtenerTodosActivos(1, 5).subscribe();

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos-activos`
    );

    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('size')).toBe('5');
    expect(req.request.params.get('sort')).toBe('fechaCreacion,desc');

    req.flush(respuestaConPage);
  });

  it('debería transformar la respuesta de eventos activos utilizando las propiedades de page', () => {

    let respuesta: any;

    service.obtenerTodosActivos(0, 10).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos-activos`
    );

    req.flush(respuestaConPage);

    expect(respuesta).toEqual({
      contenido,
      paginaActual: 2,
      tamanio: 5,
      totalElementos: 20,
      totalPaginas: 4
    });
  });

  it('debería utilizar las propiedades alternativas en la paginación de eventos activos', () => {

    let respuesta: any;

    service.obtenerTodosActivos(0, 10).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos-activos`
    );

    req.flush(respuestaConValoresAlternativos);

    expect(respuesta).toEqual({
      contenido,
      paginaActual: 3,
      tamanio: 8,
      totalElementos: 24,
      totalPaginas: 3
    });
  });

  it('debería utilizar los valores predeterminados en la paginación de eventos activos', () => {

    let respuesta: any;

    service.obtenerTodosActivos(0, 10).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(
      request => request.url === `${url}/obtener-todos-activos`
    );

    req.flush(respuestaSinValoresDePaginacion);

    expect(respuesta).toEqual({
      contenido,
      paginaActual: 0,
      tamanio: 10,
      totalElementos: contenido.length,
      totalPaginas: 1
    });
  });

  it('debería obtener un evento por su identificador', () => {

    const id = 15;

    service.obtenerPorId(id).subscribe();

    const req = httpMock.expectOne(`${url}/obtener-${id}`);

    expect(req.request.method).toBe('GET');

    req.flush(eventoRespuesta);
  });

  it('debería devolver el evento recibido del servidor', () => {

    let respuesta: EventoResponse | undefined;

    service.obtenerPorId(15).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/obtener-15`);

    req.flush(eventoRespuesta);

    expect(respuesta).toEqual(eventoRespuesta);
  });


  it('debería obtener un evento activo por su identificador', () => {

    const id = 20;

    service.obtenerActivoPorId(id).subscribe();

    const req = httpMock.expectOne(
      `${url}/obtener-activos-${id}`
    );

    expect(req.request.method).toBe('GET');

    req.flush(eventoRespuesta);
  });

  it('debería obtener las regiones disponibles', () => {

    const regiones = [] as RegionesResponse[];

    service.obtenerRegiones().subscribe();

    const req = httpMock.expectOne(`${url}/obtener-regiones`);

    expect(req.request.method).toBe('GET');

    req.flush(regiones);
  });

  it('debería devolver las regiones recibidas del servidor', () => {

    const regiones = [] as RegionesResponse[];

    let respuesta: RegionesResponse[] | undefined;

    service.obtenerRegiones().subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/obtener-regiones`);

    req.flush(regiones);

    expect(respuesta).toEqual(regiones);
  });


  it('debería crear un evento enviando el request correspondiente', () => {

    const request = {} as EventoCrearRequest;

    service.crear(request).subscribe();

    const req = httpMock.expectOne(`${url}/crear`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(request);

    req.flush(eventoRespuesta);
  });

  it('debería devolver el evento creado por el servidor', () => {

    const request = {} as EventoCrearRequest;

    let respuesta: EventoResponse | undefined;

    service.crear(request).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/crear`);

    req.flush(eventoRespuesta);

    expect(respuesta).toEqual(eventoRespuesta);
  });


  it('debería modificar un evento enviando el request correspondiente', () => {

    const request = {} as EventoModificarRequest;

    service.modificar(request).subscribe();

    const req = httpMock.expectOne(`${url}/modificar`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBe(request);

    req.flush(eventoRespuesta);
  });

  it('debería devolver el evento modificado por el servidor', () => {

    const request = {} as EventoModificarRequest;

    let respuesta: EventoResponse | undefined;

    service.modificar(request).subscribe(data => {
      respuesta = data;
    });

    const req = httpMock.expectOne(`${url}/modificar`);

    req.flush(eventoRespuesta);

    expect(respuesta).toEqual(eventoRespuesta);
  });


  it('debería realizar el borrado lógico de un evento mediante PATCH', () => {

    const id = 12;

    service.borrarLogico(id).subscribe();

    const req = httpMock.expectOne(
      `${url}/borrar-logico-${id}`
    );

    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({});

    req.flush(null);
  });


  it('debería realizar el borrado físico de un evento mediante DELETE', () => {

    const id = 12;

    service.borrarFisico(id).subscribe();

    const req = httpMock.expectOne(
      `${url}/borrar-fisico-${id}`
    );

    expect(req.request.method).toBe('DELETE');

    req.flush(null);
  });

});
