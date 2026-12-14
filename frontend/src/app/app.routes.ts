import { Routes } from '@angular/router';
import { Inicio } from '../modulos/zonaTienda/inicio/views/inicio/inicio';
import { Catalogo } from '../modulos/zonaTienda/catalogo/views/catalogo/catalogo';
import { LoginRegistro } from '../modulos/zonaCliente/auth/views/login-registro/login-registro';
import { MiCuenta } from '../modulos/zonaCliente/miCuenta/views/mi-cuenta/mi-cuenta';
import { sesionGuard } from '../modulos/_shared_/guards/sesionGuard';

export const routes: Routes = [
  { path: '', component: Inicio },
  //tienda de cada genero: /hombre (todo) y /hombre/sudaderas (una seccion). Igual con /mujer.
  //Las dos rutas de cada genero usan la misma vista; ":seccion" es la parte de la url que cambia
  { path: 'hombre', component: Catalogo, data: { genero: 'hombre' } },
  { path: 'hombre/:seccion', component: Catalogo, data: { genero: 'hombre' } },
  { path: 'mujer', component: Catalogo, data: { genero: 'mujer' } },
  { path: 'mujer/:seccion', component: Catalogo, data: { genero: 'mujer' } },
  { path: 'login', component: LoginRegistro },
  { path: 'mi-cuenta', component: MiCuenta, canActivate: [sesionGuard] },   // PRIVADA: el guard pide sesion
  { path: '**', redirectTo: '' }
];
