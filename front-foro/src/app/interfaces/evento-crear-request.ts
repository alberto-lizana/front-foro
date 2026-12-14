import { RegionEnum } from "../enums/region-enum";

export interface EventoCrearRequest {
  titulo: string;
  fechaInicioEvento: string;
  fechaTerminoEvento: string;
  ubicacion: string;
  region: RegionEnum;
}