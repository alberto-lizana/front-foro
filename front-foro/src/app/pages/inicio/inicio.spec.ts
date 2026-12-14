import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Inicio } from './inicio';

describe('Inicio', () => {
  let fixture: ComponentFixture<Inicio>;
  let component: Inicio;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Inicio],
    }).compileComponents();

    fixture = TestBed.createComponent(Inicio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });


  it('debe mostrar el título Inicio', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    expect(elemento.querySelector('h1')?.textContent).toContain('Inicio');
  });

  
  it('debe mostrar el texto principal', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    expect(elemento.querySelector('p')?.textContent).toContain('Aquí irá el contenido principal.');
  });

});