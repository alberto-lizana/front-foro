export interface Accion {
  id: string;
  titulo: string;
  icono: string;
  clase: string; 
}

export const ACCIONES_EVENTO = {
  MODIFICAR: 'modificar',
  DESACTIVAR: 'desactivar',
  ELIMINAR: 'eliminar',
} as const;

export const ACCIONES_COMENTARIO = {
  MODIFICAR: 'MODIFICAR',
  ELIMINAR: 'ELIMINAR',
} as const;
