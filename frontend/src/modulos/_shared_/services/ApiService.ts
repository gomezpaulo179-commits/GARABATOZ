//SERVICIO UNICO de peticiones: el UNICO archivo de todo el frontend que usa HttpClient.
//TODAS las peticiones de Angular a nodejs salen de aqui (lo que pide el profe: centralizar en un solo servicio).
//Las vistas y los controladores nunca hacen peticiones: se las piden a ApiService.
//
//      vista <----> controlador <----> APISERVICE <======> nodejs (/api/...)
//
//Los metodos van agrupados por tema. Cuando lleguen productos, carrito, direcciones y pedidos,
//se añaden aqui en su propio bloque.
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IEstado } from '../models/IEstado';
import { IDatosLogin, IDatosRegistro, IRespuestaLogin, IRespuestaRegistro } from '../../zonaCliente/auth/models/IAuth';

@Injectable({ providedIn: 'root' })
export class ApiService {
    private http = inject(HttpClient);

    //URL base de nodejs, escrita UNA sola vez. Es relativa: el proxy.conf.json la manda a http://localhost:3000.
    //Si algun dia el servidor cambia de direccion (por ejemplo al subirlo a internet), solo se cambia aqui.
    private readonly urlBase = '/api';

    //==================== ESTADO DEL SERVIDOR ====================

    //GET /api/estado -> { ok, mongo, mensaje }
    comprobarEstado(): Observable<IEstado> {
        return this.http.get<IEstado>(`${this.urlBase}/estado`);
    }

    //==================== AUTENTICACION (registro y login) ====================

    //POST /api/auth/registro -> 201 { ok, mensaje, idCliente }
    registro(datos: IDatosRegistro): Observable<IRespuestaRegistro> {
        return this.http.post<IRespuestaRegistro>(`${this.urlBase}/auth/registro`, datos);
    }

    //POST /api/auth/login -> 200 { ok, mensaje, accessToken, cliente }
    login(datos: IDatosLogin): Observable<IRespuestaLogin> {
        return this.http.post<IRespuestaLogin>(`${this.urlBase}/auth/login`, datos);
    }

    //Si nodejs responde con error (400, 401, 409, 500...), HttpClient NO devuelve la respuesta normal:
    //lanza un error (HttpErrorResponse) y el texto que manda node esta en  error.error.mensaje.
    //Eso lo recoge el controlador en el "error" del subscribe.
}
