import { RolResponse } from "./rol-response";

export interface UsuarioRolResponse {
  id: number;
  id_usuario: number; 
  rol: RolResponse;
}