//CONTROLADOR del catalogo: la tienda de HOMBRE o de MUJER, entera o de una seccion
//   vista catalogo <----> CATALOGOCONTROLLER <----> ApiService <======> nodejs
//
//Lo que se enseña depende de la url (app.routes.ts):
//   /hombre            -> genero 'hombre', todas las secciones
//   /hombre/sudaderas  -> genero 'hombre', solo sudaderas
//El genero va en "data" de la ruta y la seccion en el parametro ":seccion"
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ApiService } from '../../../_shared_/services/ApiService';
import { Genero, IProducto, ISeccion } from '../../_shared_/models/IProducto';

@Injectable()
export class CatalogoController {
    private apiService = inject(ApiService);
    private rutaActual = inject(ActivatedRoute);
    private destroyRef = inject(DestroyRef);

    readonly genero = signal<Genero>('hombre');
    readonly idSeccion = signal<string | null>(null);      // null = "Ver todo"
    readonly secciones = signal<ISeccion[]>([]);           // para el menu de la izquierda
    readonly productos = signal<IProducto[]>([]);
    readonly cargando = signal<boolean>(true);
    readonly error = signal<string>('');
    readonly seccionNoExiste = signal<boolean>(false);     // /hombre/zapatos -> nodejs responde 404

    //'hombre' -> 'Hombre'
    readonly titulo = computed(() => this.genero() === 'hombre' ? 'Hombre' : 'Mujer');

    //nombre de la seccion que se esta viendo: 'pantalones-anchos' -> 'Pantalones anchos'.
    //Sale de la lista de secciones (no se escribe a mano en ningun sitio de Angular)
    readonly nombreSeccion = computed(() => {
        const id = this.idSeccion();
        if (id === null) return 'Ver todo';
        return this.secciones().find(s => s.id === id)?.nombre ?? '';
    });

    //lo llama la vista al abrirse
    iniciar(): void {
        //el genero no cambia mientras se esta en esta vista: se lee una vez
        this.genero.set(this.rutaActual.snapshot.data['genero']);
        this.cargarSecciones();
        this.escucharSeccion();
    }

    //un producto esta agotado si NINGUNA de sus tallas tiene stock
    //(.some = "¿hay al menos una talla que cumpla esto?")
    agotado(producto: IProducto): boolean {
        return !producto.tallas.some(t => t.stock > 0);
    }

    //---------------- privados ----------------

    //la lista para el menu. ApiService la guarda: solo la primera vez se pide a nodejs.
    //Si falla, el menu sale vacio pero la tienda sigue funcionando
    private cargarSecciones(): void {
        this.apiService.obtenerSecciones().subscribe({
            next: (secciones) => this.secciones.set(secciones),
            error: () => this.secciones.set([])
        });
    }

    //Cada vez que cambia la seccion de la url (/hombre/camisetas -> /hombre/gorras) se piden sus productos.
    //  paramMap:   avisa cada vez que cambian los parametros de la url
    //  tap:        hace algo "de paso" (preparar la pantalla) sin cambiar el dato
    //  switchMap:  cambia la seccion por la peticion de sus productos. Si llega otra seccion antes de
    //              que responda nodejs, CANCELA la peticion anterior: asi una respuesta vieja nunca
    //              pisa a la nueva aunque el usuario pulse muy rapido
    //  catchError: si una peticion falla, se gestiona aqui dentro para que la escucha no se corte
    //  takeUntilDestroyed: deja de escuchar cuando se cierra la vista (no se quedan escuchas sueltas)
    private escucharSeccion(): void {
        this.rutaActual.paramMap.pipe(
            map(parametros => parametros.get('seccion')),
            tap(idSeccion => {
                this.idSeccion.set(idSeccion);
                this.cargando.set(true);
                this.error.set('');
                this.seccionNoExiste.set(false);
            }),
            switchMap(idSeccion =>
                this.apiService.obtenerProductosDeGenero(this.genero(), idSeccion ?? undefined).pipe(
                    map(respuesta => respuesta.productos),
                    catchError((err: HttpErrorResponse) => {
                        if (err.status === 404) {
                            this.seccionNoExiste.set(true);
                        } else {
                            this.error.set(err.error?.mensaje ?? 'No se ha podido conectar con el servidor');
                        }
                        return of([]);      // sigue con una lista vacia
                    })
                )
            ),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(productos => {
            this.productos.set(productos);
            this.cargando.set(false);
        });
    }
}
