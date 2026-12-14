//VISTA "Mi cuenta" (pagina PRIVADA: en app.routes.ts lleva canActivate: [sesionGuard])
//   VISTA <----> MiCuentaController <----> ApiService <======> nodejs
import { Component, OnInit, inject } from '@angular/core';
import { MiCuentaController } from '../../controllers/MiCuentaController';

@Component({
  selector: 'app-mi-cuenta',
  imports: [],
  providers: [MiCuentaController],
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta implements OnInit {
  protected ctrl = inject(MiCuentaController);

  ngOnInit(): void {
    this.ctrl.cargarPerfil();
  }
}
