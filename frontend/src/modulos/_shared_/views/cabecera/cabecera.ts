//VISTA compartida: cabecera que sale ARRIBA en TODAS las paginas (se pone en app.html, encima del router-outlet).
//   VISTA cabecera <----> CabeceraController <----> SesionService
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CabeceraController } from '../../controllers/CabeceraController';

@Component({
  selector: 'app-cabecera',
  imports: [RouterLink, RouterLinkActive],
  providers: [CabeceraController],
  templateUrl: './cabecera.html',
  styleUrl: './cabecera.css',
})
export class Cabecera {
  protected ctrl = inject(CabeceraController);
}
