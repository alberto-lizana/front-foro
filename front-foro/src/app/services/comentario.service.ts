import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { ComentarioResponse } from '../interfaces/comentario-response';
import { ComentarioCrearRequest } from '../interfaces/comentario-crear-request';
import { ComentarioModificarRequest } from '../interfaces/comentario-modificar-request';
import { PageSpring } from '../interfaces/pagina';

@Service()
export class ComentarioService {

  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/comentario`;

  obtenerTodos(pagina = 0, tamanio = 10) {
    const params = new HttpParams()
      .set('page', pagina)
      .set('size', tamanio);

    return this.http.get<PageSpring<ComentarioResponse>>(
      `${this.url}/obtener-todos`,
      { params }
    );
  }

  obtenerPorId(id: number) {
    return this.http.get<ComentarioResponse>(
      `${this.url}/obtener-${id}`
    );
  }

  obtenerPorEventoId(eventoId: number, pagina = 0, tamanio = 10) {
    const params = new HttpParams()
      .set('page', pagina)
      .set('size', tamanio);
  
    return this.http.get<PageSpring<ComentarioResponse>>(
      `${this.url}/obtener-por-evento-${eventoId}`,
      { params }
    );
  }

  crear(request: ComentarioCrearRequest) {
    return this.http.post<ComentarioResponse>(
      `${this.url}/crear`,
      request
    );
  }

  modificar(request: ComentarioModificarRequest) {
    return this.http.put<ComentarioResponse>(
      `${this.url}/modificar`,
      request
    );
  }

  eliminar(id: number) {
    return this.http.delete<void>(
      `${this.url}/eliminar-${id}`
    );
  }

}
