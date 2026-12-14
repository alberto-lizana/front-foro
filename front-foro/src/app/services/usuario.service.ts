import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { UsuarioRequest } from '../interfaces/usuario-request';
import { UsuarioResponse } from '../interfaces/usuario-response';
import { UsuarioModificarRequest } from '../interfaces/usuario-modificar-request';

@Service()
export class UsuarioService {

  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/usuario`;

  crear(usuario: UsuarioRequest) {
    return this.http.post<UsuarioResponse>(`${this.url}/crear`, usuario);
  }

  obtenerTodos() {
    return this.http.get<UsuarioResponse[]>(`${this.url}/obtener`);
  }

  obtenerPerfil() {
    return this.http.get<UsuarioResponse>(`${this.url}/perfil`);
  }

  modificar(usuario: UsuarioModificarRequest) {
    return this.http.put<UsuarioResponse>(`${this.url}/modificar`, usuario);
  }

}
