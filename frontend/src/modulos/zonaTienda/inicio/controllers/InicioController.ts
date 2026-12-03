//CONTROLADOR: guarda el estado de la vista y la logica; NO hace peticiones http, se las pide al servicio
//   vista <----> CONTROLADOR <----> servicio <======> nodejs
import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from '../../../_shared_/services/ApiService';

@Injectable()
export class InicioController {
    private apiService = inject(ApiService);

    //signals: variables "reactivas", cuando cambian la vista se repinta sola
    readonly cargando = signal<boolean>(true);
    readonly conectado = signal<boolean>(false);
    readonly mensaje = signal<string>('');

    comprobarServidor(): void {
        this.cargando.set(true);
        this.apiService.comprobarEstado().subscribe({
            next: (respuesta) => {
                this.conectado.set(respuesta.ok);
                this.mensaje.set(respuesta.mensaje);
                this.cargando.set(false);
            },
            error: () => {
                this.conectado.set(false);
                this.mensaje.set('No hay conexion con el servidor de nodejs');
                this.cargando.set(false);
            }
        });
    }
}
