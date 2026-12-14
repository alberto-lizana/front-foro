import { RegionEnum } from "../enums/region-enum";

export interface EventoModificarRequest {
  eventoId: number;
  titulo: string;
  fechaInicioEvento: string;
  fechaTerminoEvento: string;
  isActive: boolean;
  ubicacion: string;
  region: RegionEnum;
}