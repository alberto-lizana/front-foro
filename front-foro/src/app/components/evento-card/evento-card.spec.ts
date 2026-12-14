
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EventoCard } from './evento-card';
import { EventoResponse } from '../../interfaces/evento-response';
import { Accion, ACCIONES_EVENTO } from '../../interfaces/accion';
import { RegionEnum } from '../../enums/region-enum';

describe('EventoCard', () => {
  let fixture: ComponentFixture<EventoCard>;
  let component: EventoCard;

  const eventoMock: EventoResponse = {
    id: 1,
    titulo: 'Torneo de videojuegos',
    autorEvento: {
      id: 1,
      username: 'usuario123',
      nombre: 'Juan',
      appat: 'Pérez',
      email: 'juan@example.com',
      isActive: true,
      asignacionesRoles: [
        {
          id: 1,
          id_usuario: 1,
          rol: {
            id: 1,
            nombre: 'ROLE_USUARIO'
          }
        }
      ]
    },
    fechaInicioEvento: '2026-12-20T10:00:00',
    fechaTerminoEvento: '2026-12-20T18:00:00',
    ubicacion: 'Santiago',
    region: RegionEnum.METROPOLITANA,
    fechaCreacion: '2026-12-01T10:00:00',
    fechaModificacion: '2026-12-02T10:00:00',
    isActive: true,
    comentarios: []
  };

  const accionesMock: Accion[] = [
    {
      id: ACCIONES_EVENTO.MODIFICAR,
      titulo: 'Modificar',
      icono: 'bi bi-pencil',
      clase: 'btn-warning'
    },
    {
      id: ACCIONES_EVENTO.DESACTIVAR,
      titulo: 'Desactivar',
      icono: 'bi bi-toggle-off',
      clase: 'btn-secondary'
    },
    {
      id: ACCIONES_EVENTO.ELIMINAR,
      titulo: 'Eliminar',
      icono: 'bi bi-trash',
      clase: 'btn-danger'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventoCard],
      providers: [
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EventoCard);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('evento', eventoMock);
    fixture.detectChanges();
  });

  describe('Inicialización', () => {
    it('debería crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debería recibir el evento mediante su input', () => {
      expect(component.evento()).toEqual(eventoMock);
    });

    it('debería iniciar con las acciones vacías', () => {
      expect(component.acciones()).toEqual([]);
    });

    it('debería iniciar sin acciones visibles', () => {
      expect(component.accionesVisibles()).toEqual([]);
    });
  });

  describe('Información del evento', () => {
    it('debería mostrar el título del evento', () => {
      const titulo = fixture.nativeElement.querySelector('.evt-title');

      expect(titulo.textContent.trim()).toBe('Torneo de videojuegos');
    });

    it('debería mostrar el nombre de usuario del autor', () => {
      const contenido = fixture.nativeElement.querySelector('.evt-body');

      expect(contenido.textContent).toContain('usuario123');
    });

    it('debería mostrar la región del evento', () => {
      const region = fixture.nativeElement.querySelector('.evt-region');

      expect(region.textContent).toContain('METROPOLITANA');
    });

    it('debería mostrar Sin región cuando el evento no tiene región', () => {
      fixture.componentRef.setInput('evento', {
        ...eventoMock,
        region: null
      });

      fixture.detectChanges();

      expect(component.regionNombre()).toBe('Sin región');

      const region = fixture.nativeElement.querySelector('.evt-region');

      expect(region.textContent).toContain('Sin región');
    });

    it('debería mostrar la fecha de inicio formateada', () => {
      const contenido = fixture.nativeElement.querySelector('.evt-body');

      expect(contenido.textContent).toContain('20/12/2026');
    });

    it('debería mostrar la hora de inicio y término', () => {
      const contenido = fixture.nativeElement.querySelector('.evt-body');

      expect(contenido.textContent).toContain('10:00');
      expect(contenido.textContent).toContain('18:00');
    });

    it('debería mostrar la imagen predeterminada', () => {
      const imagen = fixture.nativeElement.querySelector('.evt-img');

      expect(imagen.getAttribute('src')).toBe(
        'assets/IMG/default_evento.jpg'
      );

      expect(imagen.getAttribute('alt')).toBe('Imagen del evento');
    });

    it('debería enlazar al detalle del evento correspondiente', () => {
      const enlace = fixture.nativeElement.querySelector('.evt-link');

      expect(enlace.getAttribute('href')).toBe('/eventos/1');
    });
  });

  describe('Estado del evento', () => {
    it('debería aplicar la clase de evento inactivo cuando isActive es false', () => {
      fixture.componentRef.setInput('evento', {
        ...eventoMock,
        isActive: false
      });

      fixture.detectChanges();

      const contenedor = fixture.nativeElement.querySelector('.evt-wrap');

      expect(contenedor.classList.contains('evento-inactivo')).toBe(true);
    });

    it('no debería aplicar la clase de evento inactivo cuando isActive es true', () => {
      const contenedor = fixture.nativeElement.querySelector('.evt-wrap');

      expect(contenedor.classList.contains('evento-inactivo')).toBe(false);
    });

    it('debería mostrar la insignia INACTIVO cuando el evento está desactivado', () => {
      fixture.componentRef.setInput('evento', {
        ...eventoMock,
        isActive: false
      });

      fixture.detectChanges();

      const insignia = fixture.nativeElement.querySelector('.evt-badge');

      expect(insignia).not.toBeNull();
      expect(insignia.textContent.trim()).toBe('INACTIVO');
    });

    it('no debería mostrar la insignia INACTIVO cuando el evento está activo', () => {
      expect(
        fixture.nativeElement.querySelector('.evt-badge')
      ).toBeNull();
    });
  });

  describe('Acciones visibles', () => {
    it('debería mostrar todas las acciones generales y desactivar cuando el evento está activo', () => {
      fixture.componentRef.setInput('acciones', accionesMock);
      fixture.detectChanges();

      expect(component.accionesVisibles()).toEqual([
        accionesMock[0],
        accionesMock[1]
      ]);
    });

    it('debería mostrar modificar y eliminar cuando el evento está inactivo', () => {
      fixture.componentRef.setInput('evento', {
        ...eventoMock,
        isActive: false
      });

      fixture.componentRef.setInput('acciones', accionesMock);
      fixture.detectChanges();

      expect(component.accionesVisibles()).toEqual([
        accionesMock[0],
        accionesMock[2]
      ]);
    });

    it('debería mostrar acciones desconocidas independientemente del estado del evento', () => {
      const accion: Accion = {
        id: 'otra-accion',
        titulo: 'Otra acción',
        icono: 'bi bi-star',
        clase: 'btn-primary'
      };

      fixture.componentRef.setInput('acciones', [accion]);
      fixture.detectChanges();

      expect(component.accionesVisibles()).toEqual([accion]);
    });

    it('debería mostrar los botones de las acciones visibles', () => {
      fixture.componentRef.setInput('acciones', accionesMock);
      fixture.detectChanges();

      const botones = fixture.nativeElement.querySelectorAll(
        '.evt-acciones button'
      );

      expect(botones.length).toBe(2);
    });

    it('debería mostrar el título de cada acción en su botón', () => {
      fixture.componentRef.setInput('acciones', accionesMock);
      fixture.detectChanges();

      const botones = fixture.nativeElement.querySelectorAll(
        '.evt-acciones button'
      );

      expect(botones[0].getAttribute('title')).toBe('Modificar');
      expect(botones[1].getAttribute('title')).toBe('Desactivar');
    });

    it('no debería mostrar el contenedor de acciones cuando no hay acciones visibles', () => {
      fixture.componentRef.setInput('acciones', []);
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector('.evt-acciones')
      ).toBeNull();
    });

    it('debería mostrar los botones con sus clases e iconos correspondientes', () => {
      fixture.componentRef.setInput('acciones', accionesMock);
      fixture.detectChanges();

      const boton = fixture.nativeElement.querySelector(
        '.evt-acciones button'
      );

      expect(boton.classList.contains('btn-warning')).toBe(true);

      const icono = boton.querySelector('i');

      expect(icono.classList.contains('bi')).toBe(true);
      expect(icono.classList.contains('bi-pencil')).toBe(true);
    });
  });

  describe('Ejecución de acciones', () => {
    it('debería emitir la acción ejecutada junto con el evento', () => {
      const ejecutarAccionSpy = vi.fn();

      component.ejecutarAccion.subscribe(ejecutarAccionSpy);

      component.ejecutar(ACCIONES_EVENTO.MODIFICAR);

      expect(ejecutarAccionSpy).toHaveBeenCalledWith({
        accionId: ACCIONES_EVENTO.MODIFICAR,
        fila: eventoMock
      });
    });

    it('debería emitir la acción correspondiente al presionar un botón', () => {
      const ejecutarAccionSpy = vi.fn();

      component.ejecutarAccion.subscribe(ejecutarAccionSpy);

      fixture.componentRef.setInput('acciones', accionesMock);
      fixture.detectChanges();

      const boton = fixture.nativeElement.querySelector(
        '.evt-acciones button'
      ) as HTMLButtonElement;

      boton.click();

      expect(ejecutarAccionSpy).toHaveBeenCalledWith({
        accionId: ACCIONES_EVENTO.MODIFICAR,
        fila: eventoMock
      });
    });

    it('debería emitir el evento actualizado cuando cambia el input', () => {
      const ejecutarAccionSpy = vi.fn();

      component.ejecutarAccion.subscribe(ejecutarAccionSpy);

      const otroEvento = {
        ...eventoMock,
        id: 2,
        titulo: 'Nuevo torneo'
      };

      fixture.componentRef.setInput('evento', otroEvento);
      fixture.detectChanges();

      component.ejecutar('otra-accion');

      expect(ejecutarAccionSpy).toHaveBeenCalledWith({
        accionId: 'otra-accion',
        fila: otroEvento
      });
    });
  });
});
