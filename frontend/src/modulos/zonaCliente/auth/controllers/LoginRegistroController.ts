//CONTROLADOR de la vista login/registro
//   vista login-registro <----> LOGINREGISTROCONTROLLER <----> ApiService <======> nodejs
//Guarda lo que escribe el usuario, lo comprueba, se lo pide a ApiService y enseña el resultado (error o exito).
//Al iniciar sesion, le pasa el token y el cliente a SesionService, que los guarda en el navegador.
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../_shared_/services/ApiService';
import { SesionService } from '../../../_shared_/services/SesionService';
import { ICajaTexto } from '../models/ICajaTexto';
import { IRespuestaLogin } from '../models/IAuth';

@Injectable()
export class LoginRegistroController {
    private apiService = inject(ApiService);
    private sesionService = inject(SesionService);
    private router = inject(Router);
    private rutaActual = inject(ActivatedRoute);

    //---------------- ESTADO DE LA VISTA ----------------

    //true = se ve "Iniciar sesion"; false = se ve "Crear cuenta"
    readonly enLogin = signal<boolean>(true);

    //todas las cajas del formulario (las mismas que pide el endpoint POST /api/auth/registro, mas "repetir contraseña")
    private readonly cajasTexto: ICajaTexto[] = [
        { id: 'nombre',     placeholder: 'Nombre',                type: 'text',     enLogin: false, enRegistro: true },
        { id: 'apellidos',  placeholder: 'Apellidos',             type: 'text',     enLogin: false, enRegistro: true },
        { id: 'email',      placeholder: 'E-mail',                type: 'email',    enLogin: true,  enRegistro: true },
        { id: 'telefono',   placeholder: 'Telefono (opcional)',   type: 'tel',      enLogin: false, enRegistro: true },
        { id: 'password',   placeholder: 'Contraseña',            type: 'password', enLogin: true,  enRegistro: true },
        { id: 'repassword', placeholder: 'Repetir contraseña',    type: 'password', enLogin: false, enRegistro: true },
    ];

    //computed = un signal que se CALCULA a partir de otros: cuando cambia enLogin, se recalcula solo
    readonly cajasVisibles = computed(() =>
        this.cajasTexto.filter(caja => this.enLogin() ? caja.enLogin : caja.enRegistro)
    );

    //---------------- DATOS DEL FORMULARIO ----------------

    //lo que hay escrito en cada caja: { email: 'paulo@...', password: '...', ... }
    readonly datos = signal<Record<string, string>>({});
    readonly aceptaPrivacidad = signal<boolean>(false);
    readonly aceptaNovedades = signal<boolean>(false);

    //---------------- RESULTADO ----------------

    readonly cargando = signal<boolean>(false);     // mientras espera a nodejs (desactiva el boton)
    readonly error = signal<string>('');            // texto del error que se enseña en rojo
    readonly exito = signal<string>('');            // texto en verde cuando todo va bien

    //---------------- ACCIONES QUE LLAMA LA VISTA ----------------

    //cada vez que el usuario escribe en una caja
    actualizarCampo(id: string, valor: string): void {
        //se crea un objeto NUEVO (con ...) para que el signal detecte el cambio
        this.datos.set({ ...this.datos(), [id]: valor });
    }

    //boton de abajo: pasar de login a registro y al reves
    alternarLoginRegistro(): void {
        this.enLogin.set(!this.enLogin());
        this.error.set('');
        this.exito.set('');
    }

    //boton principal (o pulsar Enter): iniciar sesion o crear cuenta
    enviar(): void {
        this.error.set('');
        this.exito.set('');

        //1. COMPROBAR en el navegador antes de molestar al servidor (node vuelve a comprobarlo, por seguridad)
        const fallo = this.enLogin() ? this._validarLogin() : this._validarRegistro();
        if (fallo) {
            this.error.set(fallo);
            return;
        }

        //2. PEDIRSELO a nodejs a traves de ApiService
        if (this.enLogin()) {
            this._iniciarSesion(this._valor('email'), this._valor('password'));
        } else {
            this._crearCuenta();
        }
    }

    //---------------- METODOS PRIVADOS ----------------

    private _crearCuenta(): void {
        this.cargando.set(true);
        this.apiService.registro({
            nombre: this._valor('nombre'),
            apellidos: this._valor('apellidos'),
            email: this._valor('email'),
            password: this._valor('password'),
            telefono: this._valor('telefono'),
            aceptaPrivacidad: this.aceptaPrivacidad(),
            aceptaNovedades: this.aceptaNovedades(),
        }).subscribe({
            //cuenta creada: se inicia sesion directamente con el mismo email y contraseña
            next: () => this._iniciarSesion(this._valor('email'), this._valor('password')),
            error: (err: HttpErrorResponse) => this._mostrarError(err),
        });
    }

    private _iniciarSesion(email: string, password: string): void {
        this.cargando.set(true);
        this.apiService.login({ email, password }).subscribe({
            next: (respuesta: IRespuestaLogin) => {
                this.cargando.set(false);
                //GUARDAR la sesion (token + cliente): a partir de aqui toda la app sabe que ha entrado
                this.sesionService.iniciarSesion(respuesta.accessToken, respuesta.cliente);
                this.exito.set(`Hola, ${respuesta.cliente.nombre}. Sesion iniciada`);
                //volver a la pagina de la que venia: /login?volver=/producto/123  ->  /producto/123
                //(si no viene "volver", al inicio). Se espera un momento para que se vea el mensaje
                const volver = this.rutaActual.snapshot.queryParamMap.get('volver') || '/';
                setTimeout(() => this.router.navigateByUrl(volver), 1500);
            },
            error: (err: HttpErrorResponse) => this._mostrarError(err),
        });
    }

    //nodejs manda el texto del error en { ok: false, mensaje: '...' }  ->  err.error.mensaje
    //si no hay respuesta de node (servidor apagado), err.error no trae mensaje
    private _mostrarError(err: HttpErrorResponse): void {
        this.cargando.set(false);
        this.error.set(err.error?.mensaje ?? 'No se ha podido conectar con el servidor');
    }

    private _validarLogin(): string | null {
        if (!this._valor('email') || !this._valor('password')) return 'Escribe tu email y tu contraseña';
        return null;
    }

    private _validarRegistro(): string | null {
        if (!this._valor('nombre') || !this._valor('apellidos')) return 'El nombre y los apellidos son obligatorios';
        if (!this._valor('email')) return 'El email es obligatorio';
        if (this._valor('password').length < 8) return 'La contraseña debe tener al menos 8 caracteres';
        if (this._valor('password') !== this._valor('repassword')) return 'Las contraseñas no coinciden';
        if (!this.aceptaPrivacidad()) return 'Debes aceptar la politica de privacidad';
        return null;
    }

    //valor de una caja, sin espacios al principio y al final (las contraseñas tal cual)
    private _valor(id: string): string {
        const valor = this.datos()[id] ?? '';
        return id.includes('password') ? valor : valor.trim();
    }
}
