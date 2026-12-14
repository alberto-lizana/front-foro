export enum RegionEnum {
  ARICA_Y_PARINACOTA = 'ARICA_Y_PARINACOTA',
  TARAPACÁ = 'TARAPACÁ',
  ANTOFAGASTA = 'ANTOFAGASTA',
  ATACAMA = 'ATACAMA',
  COQUIMBO = 'COQUIMBO',
  VALPARAÍSO = 'VALPARAÍSO',
  METROPOLITANA = 'METROPOLITANA',
  LIBERTADOR_BERNARDO_O1HIGGINS = 'LIBERTADOR_BERNARDO_O1HIGGINS',
  MAULE = 'MAULE',
  ÑUBLE = 'ÑUBLE',
  BIOBÍO = 'BIOBÍO',
  ARAUCANÍA = 'ARAUCANÍA',
  LOS_RÍOS = 'LOS_RÍOS',
  LOS_LAGOS = 'LOS_LAGOS',
  AYSÉN = 'AYSÉN',
  MAGALLANES = 'MAGALLANES'
}

export function obtenerNombreRegion(region: RegionEnum): string {
  return region
    .replace(/_/g, ' ')
    .replace(/1/g, "'");
}
