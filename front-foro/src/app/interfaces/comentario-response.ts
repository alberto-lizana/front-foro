import { UsuarioResponse } from "./usuario-response";

export interface ComentarioResponse {
  id: number;
  contenido: string;
  escritorComentario: UsuarioResponse;
  eventoId: number;
  fechaCreacion: string;
  fechaModificacion: string;
}