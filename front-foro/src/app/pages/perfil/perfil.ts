import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { UsuarioService } from '../../services/usuario.service';
import { UsuarioResponse } from '../../interfaces/usuario-response';
import { UsuarioModificarRequest } from '../../interfaces/usuario-modificar-request';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil implements OnInit {

  private readonly usuarioService = inject(UsuarioService);
  private readonly fb = inject(FormBuilder);

  readonly usuario = signal<UsuarioResponse | null>(null);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  readonly mensaje = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(50)
    ]],
    appat: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(50)
    ]]
  });

  ngOnInit(): void {
    this.usuarioService.obtenerPerfil().subscribe({
      next: (data) => {
        this.usuario.set(data);

        this.form.patchValue({
          nombre: data.nombre,
          appat: data.appat
        });

        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo obtener el perfil.');
        this.cargando.set(false);
      }
    });
  }

  guardar(): void {
    if (this.form.invalid || this.guardando()) {
      this.form.markAllAsTouched();
      return;
    }

    const perfil = this.usuario();

    if (!perfil) return;

    const valores = this.form.getRawValue();

    const datos: UsuarioModificarRequest = {
      nombre: valores.nombre.trim() !== perfil.nombre
        ? valores.nombre.trim()
        : null,

      appat: valores.appat.trim() !== perfil.appat
        ? valores.appat.trim()
        : null
    };

    if (!datos.nombre && !datos.appat) {
      this.mensaje.set('No hay cambios para guardar.');
      this.error.set(null);
      return;
    }

    this.guardando.set(true);
    this.error.set(null);
    this.mensaje.set(null);

    this.usuarioService.modificar(datos).subscribe({
      next: (respuesta) => {
        this.usuario.set(respuesta);

        this.form.patchValue({
          nombre: respuesta.nombre,
          appat: respuesta.appat
        });

        this.guardando.set(false);
        this.mensaje.set('Perfil actualizado correctamente.');
      },
      error: (e) => {
        this.guardando.set(false);
        this.error.set(
          e.status === 403
            ? 'No tienes permiso para modificar el perfil.'
            : e.error?.mensaje ?? 'No se pudo actualizar el perfil.'
        );
      }
    });
  }
}
