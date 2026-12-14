//SERVICIO de SESION: el UNICO sitio que sabe si el cliente ha iniciado sesion y quien es.
//NO hace peticiones http (eso solo lo hace ApiService): solo guarda y recuerda la sesion.
//
//La sesion (token + datos del cliente) se guarda en el localStorage del navegador:
//asi, al recargar la pagina o volver otro dia, sigue dentro hasta que el token caduque (1 dia).
import { Injectable, computed, signal } from '@angular/core';
import { ICliente } from '../../zonaCliente/_shared_/models/ICliente';

//nombre con el que se guarda en el localStorage
const CLAVE_SESION = 'garabatoz_sesion';

interface ISesionGuardada {
    accessToken: string;
    cliente: ICliente;
}

@Injectable({ providedIn: 'root' })
export class SesionService {

    //signals privados (solo este servicio los cambia)...
    private readonly _accessToken = signal<string>('');
    private readonly _cliente = signal<ICliente | null>(null);

    //...y publicos de SOLO LECTURA (asReadonly): el resto de la app los lee pero no los puede cambiar
    readonly accessToken = this._accessToken.asReadonly();
    readonly cliente = this._cliente.asReadonly();
    readonly haySesion = computed(() => this._accessToken() !== '');

    constructor() {
        //al arrancar la app: ¿habia una sesion guardada de antes?
        this._recuperarSesion();
    }

    //lo llama el login cuando nodejs responde bien
    iniciarSesion(accessToken: string, cliente: ICliente): void {
        this._accessToken.set(accessToken);
        this._cliente.set(cliente);
        try {
            localStorage.setItem(CLAVE_SESION, JSON.stringify({ accessToken, cliente }));
        } catch {
            //si el navegador no deja guardar (modo privado...), la sesion dura hasta cerrar la pestaña
        }
    }

    //boton "Cerrar sesion", o cuando el token ha caducado
    cerrarSesion(): void {
        this._accessToken.set('');
        this._cliente.set(null);
        try {
            localStorage.removeItem(CLAVE_SESION);
        } catch { }
    }

    //---------------- privados ----------------

    private _recuperarSesion(): void {
        try {
            const texto = localStorage.getItem(CLAVE_SESION);
            if (!texto) return;
            const sesion: ISesionGuardada = JSON.parse(texto);
            //si el token ya ha caducado, no sirve: se borra y a iniciar sesion otra vez
            if (this._tokenCaducado(sesion.accessToken)) {
                this.cerrarSesion();
                return;
            }
            this._accessToken.set(sesion.accessToken);
            this._cliente.set(sesion.cliente);
        } catch {
            this.cerrarSesion();    // lo guardado estaba roto
        }
    }

    //el token JWT tiene 3 partes separadas por puntos: cabecera.CONTENIDO.firma
    //el contenido (payload) va en base64 y lleva "exp" = cuando caduca, en SEGUNDOS desde 1970.
    //Aqui solo se LEE para saber si ha caducado; quien comprueba de verdad que el token es valido es nodejs
    private _tokenCaducado(accessToken: string): boolean {
        try {
            const contenido = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(atob(contenido));
            return !payload.exp || payload.exp * 1000 < Date.now();
        } catch {
            return true;
        }
    }
}
