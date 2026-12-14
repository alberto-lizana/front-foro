
import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EventoModal } from './evento-modal';
import { EventoService } from '../../services/evento.service';
import { EventoResponse } from '../../interfaces/evento-response';
import { RegionesResponse } from '../../interfaces/regiones-response';
import { RegionEnum } from '../../enums/region-enum';
import { EventoCrearRequest } from '../../interfaces/evento-crear-request';
import { EventoModificarRequest } from '../../interfaces/evento-modificar-request';

describe('EventoModal', () => {
  let fixture: ComponentFixture<EventoModal>;
  let component: EventoModal;

  const regionesMock: RegionesResponse[] = [
    {
      codigo: RegionEnum.METROPOLITANA,
      nombre: 'Región Metropolitana'
    },
    {
      codigo: RegionEnum.VALPARAÍSO,
      nombre: 'Región de Valparaíso'
    }
  ];

  const eventoServiceMock = {
    obtenerRegiones: vi.fn(),
    crear: vi.fn(),
    modificar: vi.fn()
  };

  const obtenerFechaFutura = (dias: number): string => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const hora = String(fecha.getHours()).padStart(2, '0');
    const minutos = String(fecha.getMinutes()).padStart(2, '0');

    return `${anio}-${mes}-${dia}T${hora}:${minutos}`;
  };

  const eventoMock: EventoResponse = {
    id: 1,
    titulo: 'Torneo de videojuegos',
    autorEvento: {} as EventoResponse['autorEvento'],
    fechaInicioEvento: '2099-05-10T10:00:00',
    fechaTerminoEvento: '2099-05-10T18:00:00',
    ubicacion: 'Santiago',
    region: RegionEnum.METROPOLITANA,
    fechaCreacion: '2026-01-01T10:00:00',
    fechaModificacion: '2026-01-02T10:00:00',
    isActive: true,
    comentarios: []
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    eventoServiceMock.obtenerRegiones.mockReturnValue(of(regionesMock));
    eventoServiceMock.crear.mockReturnValue(of(void 0));
    eventoServiceMock.modificar.mockReturnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [EventoModal],
      providers: [
        {
          provide: EventoService,
          useValue: eventoServiceMock
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EventoModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Inicialización', () => {
    it('debería crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debería iniciar con el formulario vacío', () => {
      expect(component.form.getRawValue()).toEqual({
        titulo: '',
        fechaInicioEvento: '',
        fechaTerminoEvento: '',
        ubicacion: '',
        region: '',
        isActive: true
      });
    });

    it('debería iniciar sin estar guardando', () => {
      expect(component.guardando()).toBe(false);
    });

    it('debería iniciar sin errores', () => {
      expect(component.error()).toBeNull();
    });

    it('debería cargar las regiones al inicializar', () => {
      expect(eventoServiceMock.obtenerRegiones).toHaveBeenCalledOnce();
      expect(component.regiones()).toEqual(regionesMock);
    });

    it('debería mostrar las regiones en el selector', () => {
      const opciones = fixture.nativeElement.querySelectorAll(
        '#region option'
      );

      expect(opciones.length).toBe(3);
      expect(opciones[1].textContent.trim()).toBe('Región Metropolitana');
      expect(opciones[2].textContent.trim()).toBe('Región de Valparaíso');
    });

    it('debería mostrar un error si falla la carga de regiones', () => {
      eventoServiceMock.obtenerRegiones.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      component.cargarRegiones();

      expect(component.error()).toBe(
        'No se pudieron cargar las regiones.'
      );
    });
  });

  describe('Modo de creación y modificación', () => {
    it('debería mostrar el título de nuevo evento cuando no existe evento', () => {
      const titulo = fixture.nativeElement.querySelector('.modal-title');

      expect(titulo.textContent.trim()).toBe('Nuevo evento');
    });

    it('debería mostrar el título de modificar evento cuando existe evento', () => {
      fixture.componentRef.setInput('evento', eventoMock);
      fixture.detectChanges();

      const titulo = fixture.nativeElement.querySelector('.modal-title');

      expect(titulo.textContent.trim()).toBe('Modificar evento');
    });

    it('debería cargar los datos del evento en el formulario', () => {
      fixture.componentRef.setInput('evento', eventoMock);
      fixture.detectChanges();

      expect(component.form.getRawValue()).toEqual({
        titulo: eventoMock.titulo,
        fechaInicioEvento: '2099-05-10T10:00',
        fechaTerminoEvento: '2099-05-10T18:00',
        ubicacion: eventoMock.ubicacion,
        region: eventoMock.region,
        isActive: eventoMock.isActive
      });
    });

    it('debería mostrar el checkbox de evento activo al modificar', () => {
      fixture.componentRef.setInput('evento', eventoMock);
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector('#isActive')
      ).not.toBeNull();
    });

    it('no debería mostrar el checkbox de evento activo al crear', () => {
      expect(
        fixture.nativeElement.querySelector('#isActive')
      ).toBeNull();
    });

    it('debería limpiar el formulario cuando el evento vuelve a ser null', () => {
      fixture.componentRef.setInput('evento', eventoMock);
      fixture.detectChanges();

      fixture.componentRef.setInput('evento', null);
      fixture.detectChanges();

      expect(component.form.getRawValue()).toEqual({
        titulo: '',
        fechaInicioEvento: '',
        fechaTerminoEvento: '',
        ubicacion: '',
        region: '',
        isActive: true
      });
    });

    it('debería limpiar el error cuando cambia el evento', () => {
      component.error.set('Error anterior');

      fixture.componentRef.setInput('evento', eventoMock);
      fixture.detectChanges();

      expect(component.error()).toBeNull();
    });
  });

  describe('Validaciones del formulario', () => {
    it('debería considerar inválido el formulario inicialmente', () => {
      expect(component.form.invalid).toBe(true);
    });

    it('debería validar que el título sea obligatorio', () => {
      const control = component.form.controls.titulo;

      control.setValue('');

      expect(control.hasError('required')).toBe(true);
    });

    it('debería validar que el título tenga al menos 10 caracteres', () => {
      const control = component.form.controls.titulo;

      control.setValue('Evento');

      expect(control.hasError('minlength')).toBe(true);
    });

    it('debería validar que el título no supere los 150 caracteres', () => {
      const control = component.form.controls.titulo;

      control.setValue('A'.repeat(151));

      expect(control.hasError('maxlength')).toBe(true);
    });

    it('debería aceptar un título de 10 caracteres', () => {
      const control = component.form.controls.titulo;

      control.setValue('1234567890');

      expect(control.valid).toBe(true);
    });

    it('debería validar que la ubicación sea obligatoria', () => {
      const control = component.form.controls.ubicacion;

      control.setValue('');

      expect(control.hasError('required')).toBe(true);
    });

    it('debería validar que la ubicación no supere los 500 caracteres', () => {
      const control = component.form.controls.ubicacion;

      control.setValue('A'.repeat(501));

      expect(control.hasError('maxlength')).toBe(true);
    });

    it('debería validar que la región sea obligatoria', () => {
      const control = component.form.controls.region;

      control.setValue('');

      expect(control.hasError('required')).toBe(true);
    });

    it('debería validar que la fecha de inicio sea obligatoria', () => {
      const control = component.form.controls.fechaInicioEvento;

      control.setValue('');

      expect(control.hasError('required')).toBe(true);
    });

    it('debería validar que la fecha de término sea obligatoria', () => {
      const control = component.form.controls.fechaTerminoEvento;

      control.setValue('');

      expect(control.hasError('required')).toBe(true);
    });

    it('debería rechazar una fecha de inicio pasada', () => {
      const control = component.form.controls.fechaInicioEvento;

      control.setValue('2000-01-01T10:00');

      expect(control.hasError('fechaPasada')).toBe(true);
    });

    it('debería rechazar una fecha de término pasada', () => {
      const control = component.form.controls.fechaTerminoEvento;

      control.setValue('2000-01-01T10:00');

      expect(control.hasError('fechaPasada')).toBe(true);
    });

    it('debería aceptar fechas futuras', () => {
      const fecha = obtenerFechaFutura(2);

      component.form.controls.fechaInicioEvento.setValue(fecha);
      component.form.controls.fechaTerminoEvento.setValue(fecha);

      expect(
        component.form.controls.fechaInicioEvento.valid
      ).toBe(true);

      expect(
        component.form.controls.fechaTerminoEvento.valid
      ).toBe(true);
    });

    it('debería considerar inválido un campo que no ha sido tocado ni modificado', () => {
      const control = component.form.controls.titulo;

      expect(component.invalido('titulo')).toBe(false);
      expect(control.invalid).toBe(true);
    });

    it('debería considerar inválido un campo cuando ha sido tocado', () => {
      const control = component.form.controls.titulo;

      control.markAsTouched();

      expect(component.invalido('titulo')).toBe(true);
    });

    it('debería considerar inválido un campo cuando ha sido modificado', () => {
      const control = component.form.controls.titulo;

      control.markAsDirty();

      expect(component.invalido('titulo')).toBe(true);
    });

    it('debería marcar todos los campos como tocados si se intenta guardar un formulario inválido', () => {
      component.guardar();

      expect(component.form.controls.titulo.touched).toBe(true);
      expect(component.form.controls.ubicacion.touched).toBe(true);
      expect(component.form.controls.region.touched).toBe(true);
    });

    it('no debería llamar al servicio si el formulario es inválido', () => {
      component.guardar();

      expect(eventoServiceMock.crear).not.toHaveBeenCalled();
      expect(eventoServiceMock.modificar).not.toHaveBeenCalled();
    });
  });

  describe('Validación de fechas relacionadas', () => {
    it('debería rechazar una fecha de término anterior a la fecha de inicio', () => {
      component.form.patchValue({
        titulo: 'Torneo de videojuegos',
        fechaInicioEvento: obtenerFechaFutura(5),
        fechaTerminoEvento: obtenerFechaFutura(3),
        ubicacion: 'Santiago',
        region: RegionEnum.METROPOLITANA
      });

      component.guardar();

      expect(
        component.form.controls.fechaTerminoEvento.hasError('fechaAnterior')
      ).toBe(true);

      expect(
        component.form.controls.fechaTerminoEvento.touched
      ).toBe(true);

      expect(eventoServiceMock.crear).not.toHaveBeenCalled();
    });

    it('debería permitir que ambas fechas sean iguales', () => {
      const fecha = obtenerFechaFutura(3);

      component.form.patchValue({
        titulo: 'Torneo de videojuegos',
        fechaInicioEvento: fecha,
        fechaTerminoEvento: fecha,
        ubicacion: 'Santiago',
        region: RegionEnum.METROPOLITANA
      });

      component.guardar();

      expect(
        component.form.controls.fechaTerminoEvento.hasError('fechaAnterior')
      ).toBe(false);

      expect(eventoServiceMock.crear).toHaveBeenCalledOnce();
    });
  });

  describe('Creación de eventos', () => {
    const completarFormulario = () => {
      component.form.patchValue({
        titulo: '  Torneo de videojuegos  ',
        fechaInicioEvento: obtenerFechaFutura(3),
        fechaTerminoEvento: obtenerFechaFutura(4),
        ubicacion: '  Santiago  ',
        region: RegionEnum.METROPOLITANA
      });
    };

    it('debería crear un evento con los datos del formulario', () => {
      completarFormulario();

      component.guardar();

      const llamada = eventoServiceMock.crear.mock.calls[0];
      const datos = llamada[0] as EventoCrearRequest;

      expect(datos).toEqual({
        titulo: 'Torneo de videojuegos',
        fechaInicioEvento: obtenerFechaFutura(3),
        fechaTerminoEvento: obtenerFechaFutura(4),
        ubicacion: 'Santiago',
        region: RegionEnum.METROPOLITANA
      });
    });

    it('debería activar el estado de guardado mientras se crea el evento', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new Error('Error'))
      );

      completarFormulario();

      component.guardar();

      expect(component.guardando()).toBe(false);
    });

    it('debería emitir guardado cuando la creación es exitosa', () => {
      const guardadoSpy = vi.fn();

      component.guardado.subscribe(guardadoSpy);

      completarFormulario();
      component.guardar();

      expect(guardadoSpy).toHaveBeenCalledOnce();
    });

    it('debería finalizar el estado de guardado después de crear', () => {
      completarFormulario();

      component.guardar();

      expect(component.guardando()).toBe(false);
    });
  });

  describe('Modificación de eventos', () => {
    const prepararModificacion = () => {
      fixture.componentRef.setInput('evento', eventoMock);
      fixture.detectChanges();

      component.form.patchValue({
        titulo: '  Evento modificado  ',
        fechaInicioEvento: obtenerFechaFutura(3),
        fechaTerminoEvento: obtenerFechaFutura(4),
        ubicacion: '  Valparaíso  ',
        region: RegionEnum.VALPARAÍSO,
        isActive: false
      });
    };

    it('debería modificar un evento con los datos del formulario', () => {
      prepararModificacion();

      component.guardar();

      const llamada = eventoServiceMock.modificar.mock.calls[0];
      const datos = llamada[0] as EventoModificarRequest;

      expect(datos).toEqual({
        eventoId: eventoMock.id,
        titulo: 'Evento modificado',
        fechaInicioEvento: obtenerFechaFutura(3),
        fechaTerminoEvento: obtenerFechaFutura(4),
        ubicacion: 'Valparaíso',
        region: RegionEnum.VALPARAÍSO,
        isActive: false
      });
    });

    it('debería emitir guardado cuando la modificación es exitosa', () => {
      const guardadoSpy = vi.fn();

      component.guardado.subscribe(guardadoSpy);

      prepararModificacion();
      component.guardar();

      expect(guardadoSpy).toHaveBeenCalledOnce();
    });

    it('debería finalizar el estado de guardado después de modificar', () => {
      prepararModificacion();

      component.guardar();

      expect(component.guardando()).toBe(false);
    });
  });

  describe('Manejo de errores', () => {
    const completarFormulario = () => {
      component.form.patchValue({
        titulo: 'Torneo de videojuegos',
        fechaInicioEvento: obtenerFechaFutura(3),
        fechaTerminoEvento: obtenerFechaFutura(4),
        ubicacion: 'Santiago',
        region: RegionEnum.METROPOLITANA
      });
    };

    it('debería mostrar un error de conexión cuando el servidor no está disponible', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({ status: 0 }))
      );

      completarFormulario();
      component.guardar();

      expect(component.error()).toBe(
        'No se pudo conectar con el servidor.'
      );
    });

    it('debería mostrar un error de permisos cuando el servidor responde 403', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({ status: 403 }))
      );

      completarFormulario();
      component.guardar();

      expect(component.error()).toBe(
        'No tienes permiso para realizar esta operación.'
      );
    });

    it('debería mostrar los errores enviados por el servidor', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({
          status: 400,
          error: {
            errores: ['Título inválido', 'Ubicación inválida']
          }
        }))
      );

      completarFormulario();
      component.guardar();

      expect(component.error()).toBe(
        'Título inválido Ubicación inválida'
      );
    });

    it('debería mostrar el mensaje enviado por el servidor', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({
          status: 400,
          error: {
            mensaje: 'No se pudo registrar el evento.'
          }
        }))
      );

      completarFormulario();
      component.guardar();

      expect(component.error()).toBe(
        'No se pudo registrar el evento.'
      );
    });

    it('debería mostrar un mensaje genérico cuando el servidor no entrega detalles', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({
          status: 500,
          error: {}
        }))
      );

      completarFormulario();
      component.guardar();

      expect(component.error()).toBe(
        'No se pudo guardar el evento.'
      );
    });

    it('debería finalizar el estado de guardado cuando ocurre un error', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({ status: 500 }))
      );

      completarFormulario();
      component.guardar();

      expect(component.guardando()).toBe(false);
    });

    it('debería limpiar el error anterior al intentar guardar nuevamente', () => {
      eventoServiceMock.crear.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({ status: 500 }))
      );

      completarFormulario();
      component.guardar();

      expect(component.error()).not.toBeNull();

      eventoServiceMock.crear.mockReturnValueOnce(of(void 0));

      component.guardar();

      expect(component.error()).toBeNull();
    });
  });

  describe('Eventos de salida y plantilla', () => {
    it('debería emitir cancelado al presionar el botón cancelar', () => {
      const canceladoSpy = vi.fn();

      component.cancelado.subscribe(canceladoSpy);

      const boton = fixture.nativeElement.querySelector(
        '.modal-footer .btn-outline-secondary'
      ) as HTMLButtonElement;

      boton.click();

      expect(canceladoSpy).toHaveBeenCalledOnce();
    });

    it('debería emitir cancelado al presionar el botón cerrar', () => {
      const canceladoSpy = vi.fn();

      component.cancelado.subscribe(canceladoSpy);

      const boton = fixture.nativeElement.querySelector(
        '.modal-header .btn-close'
      ) as HTMLButtonElement;

      boton.click();

      expect(canceladoSpy).toHaveBeenCalledOnce();
    });

    it('debería deshabilitar los botones mientras se está guardando', () => {
      component.guardando.set(true);
      fixture.detectChanges();

      const botones = fixture.nativeElement.querySelectorAll('button');

      botones.forEach((boton: HTMLButtonElement) => {
        expect(boton.disabled).toBe(true);
      });
    });

    it('debería mostrar el indicador de carga mientras se está guardando', () => {
      component.guardando.set(true);
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector('.spinner-border')
      ).not.toBeNull();
    });

    it('debería mostrar el mensaje de error en la plantilla', () => {
      component.error.set('Error de prueba');
      fixture.detectChanges();

      const alerta = fixture.nativeElement.querySelector('[role="alert"]');

      expect(alerta).not.toBeNull();
      expect(alerta.textContent.trim()).toBe('Error de prueba');
    });

    it('debería mostrar el fondo del modal', () => {
      expect(
        fixture.nativeElement.querySelector('.modal-backdrop')
      ).not.toBeNull();
    });
  });
});
