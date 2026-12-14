import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { EventoResponse } from '../../interfaces/evento-response';
import { Accion, ACCIONES_EVENTO } from '../../interfaces/accion';
import { obtenerNombreRegion } from '../../enums/region-enum';

@Component({
  selector: 'app-evento-card',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './evento-card.html',
  styleUrl: './evento-card.css',
})
export class EventoCard {

  readonly evento = input.required<EventoResponse>();
  readonly acciones = input<Accion[]>([]);

  readonly ejecutarAccion = output<{ accionId: string; fila: EventoResponse }>();

  readonly accionesVisibles = computed(() =>
    this.acciones().filter(a => {
      switch (a.id) {
        case ACCIONES_EVENTO.DESACTIVAR: return this.evento().isActive;
        case ACCIONES_EVENTO.ELIMINAR:   return !this.evento().isActive;
        default:           return true;
      }
    })
  );

  readonly regionNombre = computed(() => {
    const region = this.evento().region;
    return region ? obtenerNombreRegion(region) : 'Sin región';
  });

  ejecutar(accionId: string): void {
    this.ejecutarAccion.emit({ accionId, fila: this.evento() });
  }
}