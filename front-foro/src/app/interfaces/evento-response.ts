import { ComentarioResponse } from "./comentario-response";
import { RegionEnum } from "../enums/region-enum";
import { UsuarioResponse } from "./usuario-response";

export interface EventoResponse {
  id: number;
  titulo: string;
  autorEvento: UsuarioResponse;
  fechaInicioEvento: string;
  fechaTerminoEvento: string;
  ubicacion: string;
  region: RegionEnum;
  fechaCreacion: string;
  fechaModificacion: string;
  isActive: boolean;
  comentarios: ComentarioResponse[];
}