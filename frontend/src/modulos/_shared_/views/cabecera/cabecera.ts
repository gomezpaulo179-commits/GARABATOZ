//VISTA compartida: cabecera que sale ARRIBA en TODAS las paginas (se pone en app.html, encima del router-outlet).
//De momento solo tiene enlaces, sin logica, asi que no necesita controlador.
//En el paso 2.9 enseñara el nombre del cliente cuando haya iniciado sesion, y en la fase 8 sera el menu completo.
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cabecera',
  imports: [RouterLink],
  templateUrl: './cabecera.html',
  styleUrl: './cabecera.css',
})
export class Cabecera {}
