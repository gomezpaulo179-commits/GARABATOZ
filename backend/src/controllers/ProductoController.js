//CONTROLADOR de productos: la tienda (rutas PUBLICAS: no hace falta haber iniciado sesion para ver la ropa)
//      router ----> ProductoController ----> DbService ======> MongoDB Atlas
import Producto, { SECCIONES, GENEROS } from '../models/Producto.js';

export default class ProductoController {
    constructor(dbService) {
        this.dbService = dbService;
    }

    //GET /api/productos  ->  200 { ok, productos: [...] }
    //todos los productos ACTIVOS (los retirados no se enseñan), los mas nuevos primero
    listar() {
        return async (req, res) => {
            try {
                const productos = await this._buscarActivos({});
                res.status(200).json({ ok: true, productos });

            } catch (error) {
                console.error('error en listar productos:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error en el servidor al obtener los productos' });
            }
        };
    }

    //GET /api/productos/secciones  ->  200 { ok, secciones: [{ id, nombre }, ...] }
    //la lista de secciones sale del modelo: asi solo esta escrita en un sitio (Producto.js).
    //Angular la pide UNA vez y la guarda para pintar el menu de secciones
    listarSecciones() {
        return (req, res) => {
            res.status(200).json({ ok: true, secciones: SECCIONES });
        };
    }

    //GET /api/productos/genero/:genero                       ->  200 { ok, genero, seccion: null, productos }
    //GET /api/productos/genero/:genero/seccion/:idSeccion    ->  200 { ok, genero, seccion: { id, nombre }, productos }
    //                                                        ->  404 si el genero o la seccion no existen
    //Devuelve las prendas de ese genero (hombre o mujer).
    //Las dos rutas usan este mismo metodo: si la url trae seccion, se filtra tambien por seccion
    listarPorGenero() {
        return async (req, res) => {
            try {
                const { genero, idSeccion } = req.params;

                if (!GENEROS.includes(genero)) {
                    return res.status(404).json({ ok: false, mensaje: 'Esa parte de la tienda no existe' });
                }

                const filtro = { genero };

                //seccion opcional: solo si viene en la url
                let seccion = null;
                if (idSeccion !== undefined) {
                    seccion = SECCIONES.find(s => s.id === idSeccion);
                    if (!seccion) {
                        return res.status(404).json({ ok: false, mensaje: 'La seccion no existe' });
                    }
                    filtro.seccion = seccion.id;
                }

                const productos = await this._buscarActivos(filtro);
                res.status(200).json({ ok: true, genero, seccion, productos });

            } catch (error) {
                console.error('error en listar productos por genero:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error en el servidor al obtener los productos' });
            }
        };
    }

    //---------------- privados ----------------

    //busca los productos ACTIVOS que cumplan el filtro, ordenados, y los devuelve listos para el frontend.
    //Lo usan listar() y listarPorGenero(): asi la consulta esta escrita una sola vez
    async _buscarActivos(filtro) {
        const productosBd = await this.dbService.find(
            'productos',
            { ...filtro, activo: true },                    // el filtro que llegue + solo activos
            { sort: { fechaAlta: -1, nombre: 1 } }          // mas nuevos primero; si empatan, por nombre
        );
        //nunca se manda el documento de mongo tal cual: pasa por el modelo (el _id como texto en "id")
        return productosBd.map(p => Producto.aPublico(p));
    }
}
