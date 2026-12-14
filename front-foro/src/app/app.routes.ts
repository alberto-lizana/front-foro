
import { Routes } from '@angular/router';

import { Layout } from './components/layout/layout';


import { Inicio } from './pages/inicio/inicio';
import { authGuard } from './guards/auth-guard';
import { guestGuard } from './guards/guest-guard';

export const routes: Routes = [
    // Sin navbar
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
        import('./pages/login/login').then(m => m.Login),
    },
    {
        path: 'recuperar',
        canActivate: [guestGuard],
        loadComponent: () =>
        import('./pages/recuperar-password/recuperar-password')
            .then(m => m.RecuperarPassword),
    },
    {
        path: 'restablecer',
        canActivate: [guestGuard],
        loadComponent: () =>
        import('./pages/restablecer-password/restablecer-password')
            .then(m => m.RestablecerPassword),
    },
    {
        path: 'registro',
        canActivate: [guestGuard],
        loadComponent: () =>
        import('./pages/registro/registro').then(m => m.Registro),
    },

    // Con navbar (layout)
    {
        path: '',
        component: Layout,
        children: [
            {
                path: 'inicio',
                component: Inicio,
            },
            {
                path: 'eventos',
                loadComponent: () =>
                    import('./pages/eventos/eventos').then(m => m.Eventos),
            },
            {
                path: 'eventos/:id',
                loadComponent: () =>
                    import('./components/detalle-evento/detalle-evento')
                    .then(m => m.DetalleEvento)
            },


            // Páginas privadas
            {
                path: 'perfil',
                canActivate: [authGuard],
                loadComponent: () =>
                    import('./pages/perfil/perfil').then(m => m.Perfil),
            },

            {   
                path: '',
                pathMatch: 'full',
                redirectTo: 'inicio',
            },
        ],
    },

    {
        path: '**',
        redirectTo: 'inicio',
    },
];
