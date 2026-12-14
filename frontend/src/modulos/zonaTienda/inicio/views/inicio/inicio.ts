//VISTA de la portada: titulo GARABATOZ en grafiti y la pantalla dividida en HOMBRE y MUJER.
//No tiene controlador: no pide nada a nodejs ni tiene estado, solo son dos enlaces.
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  //letras del titulo en grafiti: cada una con su giro (grados) y su subida (em)
  //para que no queden rectas como un texto normal. Es algo solo visual, por eso va en la vista
  protected readonly letrasTitulo = [
    { letra: 'G', giro: -8, subida: 0.05 },
    { letra: 'A', giro: 6,  subida: -0.10 },
    { letra: 'R', giro: -4, subida: 0.08 },
    { letra: 'A', giro: 9,  subida: -0.05 },
    { letra: 'B', giro: -6, subida: 0.10 },
    { letra: 'A', giro: 5,  subida: -0.08 },
    { letra: 'T', giro: -9, subida: 0.04 },
    { letra: 'O', giro: 7,  subida: -0.10 },
    { letra: 'Z', giro: -5, subida: 0.06 },
  ];

  //las dos mitades de la portada (si algun dia hay mas partes, se añaden aqui)
  protected readonly mitades = [
    { texto: 'HOMBRE', ruta: '/hombre', clase: 'mitad-hombre' },
    { texto: 'MUJER',  ruta: '/mujer',  clase: 'mitad-mujer' },
  ];
}
