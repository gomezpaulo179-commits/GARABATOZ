//CONTROLADOR de la cabecera: sabe si hay sesion (lo lee de SesionService) y cierra sesion
//   vista cabecera <----> CABECERACONTROLLER <----> SesionService
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SesionService } from '../services/SesionService';

@Injectable()
export class CabeceraController {
    private sesionService = inject(SesionService);
    private router = inject(Router);

    //se leen tal cual de SesionService: si cambia la sesion, la cabecera se repinta sola
    readonly haySesion = this.sesionService.haySesion;
    readonly cliente = this.sesionService.cliente;

    //"Iniciar sesion": va al login recordando la pagina actual, para volver aqui al entrar
    irALogin(): void {
        const volver = this.router.url.startsWith('/login') ? '/' : this.router.url;
        this.router.navigate(['/login'], { queryParams: { volver } });
    }

    cerrarSesion(): void {
        this.sesionService.cerrarSesion();
        this.router.navigateByUrl('/');
    }
}
