import { HttpClient, HttpParams } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { map } from 'rxjs';

import { environment } from '../../environments/environment';
import { Pagina, PageSpring } from '../interfaces/pagina';
import { EventoResponse } from '../interfaces/evento-response';
import { EventoModificarRequest } from '../interfaces/evento-modificar-request';

import { RegionesResponse } from '../interfaces/regiones-response';
import { EventoCrearRequest } from '../interfaces/evento-crear-request';

@Service()
export class EventoService {

  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/evento`;

  obtenerTodos(pagina: number, tamanio: number) {
    const params = new HttpParams()
      .set('page', pagina)
      .set('size', tamanio)
      .set('sort', 'fechaCreacion,desc');

    return this.http
      .get<PageSpring<EventoResponse>>(`${this.url}/obtener-todos`, { params })
      .pipe(
        map((r): Pagina<EventoResponse> => ({
          contenido: r.content,
          paginaActual: r.page?.number ?? r.number ?? 0,
          tamanio: r.page?.size ?? r.size ?? tamanio,
          totalElementos: r.page?.totalElements ?? r.totalElements ?? r.content.length,
          totalPaginas: r.page?.totalPages ?? r.totalPages ?? 1,
        }))
      );
  }

  obtenerTodosActivos(pagina: number, tamanio: number) {
    const params = new HttpParams()
      .set('page', pagina)
      .set('size', tamanio)
      .set('sort', 'fechaCreacion,desc');

    return this.http
      .get<PageSpring<EventoResponse>>(`${this.url}/obtener-todos-activos`, { params })
      .pipe(
        map((r): Pagina<EventoResponse> => ({
          contenido: r.content,
          paginaActual: r.page?.number ?? r.number ?? 0,
          tamanio: r.page?.size ?? r.size ?? tamanio,
          totalElementos: r.page?.totalElements ?? r.totalElements ?? r.content.length,
          totalPaginas: r.page?.totalPages ?? r.totalPages ?? 1,
        }))
      );
  }

  obtenerPorId(id: number) {
    return this.http.get<EventoResponse>(
      `${this.url}/obtener-${id}`
    );
  }

  obtenerActivoPorId(id: number) {
    return this.http.get<EventoResponse>(
      `${this.url}/obtener-activos-${id}`
    );
  }

  obtenerRegiones() {
    return this.http.get<RegionesResponse[]>(
      `${this.url}/obtener-regiones`
    );
  }

  crear(evento: EventoCrearRequest) {
    return this.http.post<EventoResponse>(
      `${this.url}/crear`,
      evento
    );
  }

  modificar(evento: EventoModificarRequest) {
    return this.http.put<EventoResponse>(
      `${this.url}/modificar`,
      evento
    );
  }

  borrarLogico(id: number) {
    return this.http.patch<void>(
      `${this.url}/borrar-logico-${id}`,
      {}
    );
  }

  borrarFisico(id: number) {
    return this.http.delete<void>(
      `${this.url}/borrar-fisico-${id}`
    );
  }
}