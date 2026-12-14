import { describe, expect, it } from 'vitest';

import { RegionEnum, obtenerNombreRegion } from './region-enum';

describe('RegionEnum', () => {
  it('debería contener las 16 regiones de Chile', () => {
    expect(Object.values(RegionEnum)).toHaveLength(16);
  });

  it('debería contener los valores correspondientes a cada región', () => {
    expect(Object.values(RegionEnum)).toEqual([
      'ARICA_Y_PARINACOTA',
      'TARAPACÁ',
      'ANTOFAGASTA',
      'ATACAMA',
      'COQUIMBO',
      'VALPARAÍSO',
      'METROPOLITANA',
      'LIBERTADOR_BERNARDO_O1HIGGINS',
      'MAULE',
      'ÑUBLE',
      'BIOBÍO',
      'ARAUCANÍA',
      'LOS_RÍOS',
      'LOS_LAGOS',
      'AYSÉN',
      'MAGALLANES',
    ]);
  });
});

describe('obtenerNombreRegion', () => {
  it('debería reemplazar los guiones bajos por espacios', () => {
    expect(obtenerNombreRegion(RegionEnum.ARICA_Y_PARINACOTA))
      .toBe('ARICA Y PARINACOTA');
  });

  it('debería reemplazar el número 1 por un apóstrofo', () => {
    expect(obtenerNombreRegion(RegionEnum.LIBERTADOR_BERNARDO_O1HIGGINS))
      .toBe("LIBERTADOR BERNARDO O'HIGGINS");
  });
  
    it('debería conservar el nombre cuando no necesita reemplazos', () => {
    expect(obtenerNombreRegion(RegionEnum.ANTOFAGASTA))
        .toBe('ANTOFAGASTA');
    });
});
