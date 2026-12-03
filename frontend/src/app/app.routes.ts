import { Routes } from '@angular/router';
import { Inicio } from '../modulos/zonaTienda/inicio/views/inicio/inicio';
import { LoginRegistro } from '../modulos/zonaCliente/auth/views/login-registro/login-registro';

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'login', component: LoginRegistro },
  { path: '**', redirectTo: '' }
];
