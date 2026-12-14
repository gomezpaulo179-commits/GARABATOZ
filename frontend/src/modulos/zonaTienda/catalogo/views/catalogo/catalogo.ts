//VISTA del catalogo: menu de secciones (a la izquierda) + rejilla con las tarjetas de HOMBRE o de MUJER
//   VISTA <----> CatalogoController <----> ApiService <======> nodejs
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogoController } from '../../controllers/CatalogoController';
import { EurosPipe } from '../../../../_shared_/pipes/euros.pipe';

@Component({
  selector: 'app-catalogo',
  imports: [EurosPipe, RouterLink, RouterLinkActive],
  providers: [CatalogoController],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo implements OnInit {
  protected ctrl = inject(CatalogoController);

  ngOnInit(): void {
    this.ctrl.iniciar();
  }
}
