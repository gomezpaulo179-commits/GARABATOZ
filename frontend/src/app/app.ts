import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Cabecera } from '../modulos/_shared_/views/cabecera/cabecera';

@Component({
  imports: [RouterOutlet, Cabecera],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
