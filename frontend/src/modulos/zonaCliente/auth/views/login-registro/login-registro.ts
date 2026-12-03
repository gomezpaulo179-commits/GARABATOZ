//VISTA login/registro: solo pinta lo que tiene el controlador y le avisa de los clicks
//   VISTA <----> controlador <----> servicio <======> nodejs
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoginRegistroController } from '../../controllers/LoginRegistroController';

@Component({
  selector: 'app-login-registro',
  imports: [RouterLink],
  providers: [LoginRegistroController],   // cada vez que se abre la vista, controlador nuevo
  templateUrl: './login-registro.html',
  styleUrl: './login-registro.css',
})
export class LoginRegistro {
  protected ctrl = inject(LoginRegistroController);
}
