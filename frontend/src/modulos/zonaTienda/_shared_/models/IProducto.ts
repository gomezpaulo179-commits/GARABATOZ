//MODELO del producto en Angular: la forma de los datos que devuelve nodejs (Producto.aPublico en el backend)

//a quien va dirigida la prenda
export type Genero = 'hombre' | 'mujer';

//una talla y cuantas unidades quedan
export interface ITalla {
    talla: string;          // 'S', 'M', 'L', 'XL', 'Unica'...
    stock: number;
}

export interface IProducto {
    id: string;             // el _id de mongo convertido a texto
    nombre: string;
    descripcion: string;
    precio: number;         // en CENTIMOS: 2999 = 29,99 €
    seccion: string;        // id de la seccion: 'camisetas', 'sudaderas'...
    genero: Genero;
    tallas: ITalla[];
    imagenes: string[];     // urls de las fotos
    destacado: boolean;
    activo: boolean;
    fechaAlta: number;      // milisegundos
}

//una seccion de la tienda (la lista la manda nodejs)
export interface ISeccion {
    id: string;             // 'pantalones-anchos' (va en la url)
    nombre: string;         // 'Pantalones anchos' (lo que se enseña)
}

//respuesta de GET /api/productos/genero/:genero  (y /genero/:genero/seccion/:idSeccion)
export interface IRespuestaGenero {
    ok: boolean;
    genero: Genero;
    seccion: ISeccion | null;   // null si no se ha pedido una seccion concreta
    productos: IProducto[];
}

//respuesta de GET /api/productos/secciones
export interface IRespuestaSecciones {
    ok: boolean;
    secciones: ISeccion[];
}
