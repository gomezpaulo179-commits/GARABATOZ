//MODELO: define la FORMA que tiene un producto (una prenda) en la coleccion "productos" de MongoDB.
//Igual que Cliente.js: con el driver nativo mongo no obliga a ninguna estructura, asi que todos los
//productos se crean SIEMPRE con Producto.crear() para que tengan los mismos campos.

//secciones de la tienda: id (el que se guarda y va en la url) y nombre (el que se enseña)
export const SECCIONES = [
    { id: 'camisetas',         nombre: 'Camisetas' },
    { id: 'sudaderas',         nombre: 'Sudaderas' },
    { id: 'pantalones-anchos', nombre: 'Pantalones anchos' },
    { id: 'chandal',           nombre: 'Chándal' },
    { id: 'gorras',            nombre: 'Gorras' },
];

//generos: a quien va dirigida la prenda. Cada prenda es de UNO de los dos (no hay ropa unisex)
export const GENEROS = ['hombre', 'mujer'];

export default class Producto {

    //recibe los datos de un producto y devuelve el documento listo para guardar en mongo
    //  precio: en CENTIMOS (2999 = 29,99 €). Ver explicacion en SEGUIMIENTO.md
    //  genero: 'hombre' | 'mujer'
    //  tallas: [{ talla: 'M', stock: 5 }, ...]   (las gorras: [{ talla: 'Unica', stock: 10 }])
    static crear({ nombre, descripcion = '', precio, seccion, genero, tallas = [], imagenes = [], destacado = false }) {
        if (!SECCIONES.some(s => s.id === seccion)) {
            throw new Error(`La seccion "${seccion}" no existe`);
        }
        if (!GENEROS.includes(genero)) {
            throw new Error(`El genero "${genero}" no es valido (hombre o mujer)`);
        }
        if (!Number.isInteger(precio) || precio <= 0) {
            throw new Error('El precio tiene que ser un numero entero de centimos mayor que 0');
        }
        return {
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precio,
            seccion,
            genero,
            tallas: tallas.map(t => ({ talla: t.talla, stock: t.stock })),
            imagenes,               // urls de las fotos (en la fase 7, de Cloudinary)
            destacado,              // true = sale en la portada
            activo: true,           // false = retirado de la tienda (no se borra, por si esta en pedidos antiguos)
            fechaAlta: Date.now(),  // milisegundos, como en Cliente
        };
    }

    //devuelve el producto listo para mandarlo al frontend: con el _id de mongo como texto en "id"
    //(mismo criterio que Cliente.aPublico)
    static aPublico(productoBd) {
        const { _id, ...resto } = productoBd;
        return { id: _id.toString(), ...resto };
    }
}
