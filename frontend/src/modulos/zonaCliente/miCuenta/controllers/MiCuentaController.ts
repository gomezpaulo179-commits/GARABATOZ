//CONTROLADOR de "Mi cuenta": pide a nodejs los datos del cliente (ruta PRIVADA, con token)
//   vista mi-cuenta <----> MICUENTACONTROLLER <----> ApiService <======> nodejs GET /api/cliente/perfil
//(en la fase 5 aqui iran tambien las direcciones de envio)
import { Injectable, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ApiService } from '../../../_shared_/services/ApiService';
import { SesionService } from '../../../_shared_/services/SesionService';
import { ICliente } from '../../_shared_/models/ICliente';

@Injectable()
export class MiCuentaController {
    private apiService = inject(ApiService);
    private sesionService = inject(SesionService);
    private router = inject(Router);

    readonly cliente = signal<ICliente | null>(null);
    readonly cargando = signal<boolean>(true);
    readonly error = signal<string>('');

    cargarPerfil(): void {
        this.cargando.set(true);
        this.apiService.obtenerPerfil().subscribe({
            next: (respuesta) => {
                this.cliente.set(respuesta.cliente);
                this.cargando.set(false);
            },
            error: (err: HttpErrorResponse) => {
                this.cargando.set(false);
                //401 = el token no vale o ha caducado: se cierra la sesion y a iniciar sesion otra vez
                if (err.status === 401) {
                    this.sesionService.cerrarSesion();
                    this.router.navigate(['/login'], { queryParams: { volver: '/mi-cuenta' } });
                    return;
                }
                this.error.set(err.error?.mensaje ?? 'No se ha podido conectar con el servidor');
            }
        });
    }

    //fechaCreacion viene en milisegundos -> texto "14/12/2026"
    fechaAlta(): string {
        const fecha = this.cliente()?.cuenta.fechaCreacion;
        return fecha ? new Date(fecha).toLocaleDateString('es-ES') : '';
    }
}
