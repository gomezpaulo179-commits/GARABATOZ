//PIPE "euros": convierte un precio en CENTIMOS al texto que se enseña.   4999 -> "49,99 €"
//Un pipe es un "filtro" para las plantillas HTML:   {{ producto.precio | euros }}
//Se usara en el catalogo, la ficha de producto, el carrito y los pedidos: asi el formato esta en un solo sitio.
import { Pipe, PipeTransform } from '@angular/core';

//Intl.NumberFormat: formato de numeros del propio navegador, en español de España y en euros
const formatoEuros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

@Pipe({ name: 'euros' })
export class EurosPipe implements PipeTransform {
    transform(centimos: number): string {
        return formatoEuros.format(centimos / 100);
    }
}
