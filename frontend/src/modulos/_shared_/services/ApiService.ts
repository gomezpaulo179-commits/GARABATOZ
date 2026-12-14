//SERVICIO UNICO de peticiones: el UNICO archivo de todo el frontend que usa HttpClient.
//TODAS las peticiones de Angular a nodejs salen de aqui (lo que pide el profe: centralizar en un solo servicio).
//Las vistas y los controladores nunca hacen peticiones: se las piden a ApiService.
//
//      vista <----> controlador <----> APISERVICE <======> nodejs (/api/...)
//
//Los metodos van agrupados por tema. Cuando lleguen productos, carrito, direcciones y pedidos,
//se añaden aqui en su propio bloque.
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { SesionService } from './SesionService';
import { ICliente } from '../../zonaCliente/_shared_/models/ICliente';
import { IDatosLogin, IDatosRegistro, IRespuestaLogin, IRespuestaRegistro } from '../../zonaCliente/auth/models/IAuth';
import { Genero, IRespuestaGenero, IRespuestaSecciones, ISeccion } from '../../zonaTienda/_shared_/models/IProducto';

@Injectable({ providedIn: 'root' })
export class ApiService {
    private http = inject(HttpClient);
    private sesionService = inject(SesionService);

    //URL base de nodejs, escrita UNA sola vez. Es relativa: el proxy.conf.json la manda a http://localhost:3000.
    //Si algun dia el servidor cambia de direccion (por ejemplo al subirlo a internet), solo se cambia aqui.
    private readonly urlBase = '/api';

    //las secciones de la tienda casi nunca cambian: se piden a nodejs UNA vez y se guardan aqui (cache).
    //Las siguientes veces se devuelve lo guardado, sin volver a llamar al servidor
    private secciones$?: Observable<ISeccion[]>;

    //==================== AUTENTICACION (registro y login) ====================

    //POST /api/auth/registro -> 201 { ok, mensaje, idCliente }
    registro(datos: IDatosRegistro): Observable<IRespuestaRegistro> {
        return this.http.post<IRespuestaRegistro>(`${this.urlBase}/auth/registro`, datos);
    }

    //POST /api/auth/login -> 200 { ok, mensaje, accessToken, cliente }
    login(datos: IDatosLogin): Observable<IRespuestaLogin> {
        return this.http.post<IRespuestaLogin>(`${this.urlBase}/auth/login`, datos);
    }

    //==================== TIENDA (rutas publicas) ====================

    //GET /api/productos/genero/hombre                      -> 200 { ok, genero, seccion: null, productos }
    //GET /api/productos/genero/hombre/seccion/sudaderas    -> 200 { ok, genero, seccion: { id, nombre }, productos }
    //idSeccion es opcional (el ? ): si no se pasa, trae todo lo de ese genero
    obtenerProductosDeGenero(genero: Genero, idSeccion?: string): Observable<IRespuestaGenero> {
        const url = idSeccion
            ? `${this.urlBase}/productos/genero/${genero}/seccion/${idSeccion}`
            : `${this.urlBase}/productos/genero/${genero}`;
        return this.http.get<IRespuestaGenero>(url);
    }

    //GET /api/productos/secciones -> 200 { ok, secciones: [{ id, nombre }, ...] }
    //Solo la PRIMERA llamada va a nodejs. shareReplay(1) guarda la ultima respuesta y se la da a
    //quien la pida despues. ??= significa "si todavia no tiene valor, dale este".
    //Si la peticion falla, no se guarda nada y la siguiente vez se vuelve a intentar.
    obtenerSecciones(): Observable<ISeccion[]> {
        this.secciones$ ??= this.http.get<IRespuestaSecciones>(`${this.urlBase}/productos/secciones`).pipe(
            map(respuesta => respuesta.secciones),
            shareReplay(1)
        );
        return this.secciones$;
    }

    //==================== CLIENTE (rutas PRIVADAS: llevan el token) ====================

    //GET /api/cliente/perfil -> 200 { ok, cliente }   (401 si no hay token o ha caducado)
    obtenerPerfil(): Observable<{ ok: boolean; cliente: ICliente }> {
        return this.http.get<{ ok: boolean; cliente: ICliente }>(`${this.urlBase}/cliente/perfil`, { headers: this._cabecerasConToken() });
    }

    //==================== PRIVADOS ====================

    //cabecera  Authorization: Bearer <token>  para las rutas privadas de nodejs (verificarAccessToken).
    //Se construye AQUI, en un solo sitio: todos los metodos privados la usan
    private _cabecerasConToken(): HttpHeaders {
        return new HttpHeaders({ Authorization: `Bearer ${this.sesionService.accessToken()}` });
    }

    //Si nodejs responde con error (400, 401, 409, 500...), HttpClient NO devuelve la respuesta normal:
    //lanza un error (HttpErrorResponse) y el texto que manda node esta en  error.error.mensaje.
    //Eso lo recoge el controlador en el "error" del subscribe.
}
