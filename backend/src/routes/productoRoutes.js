//RUTAS de productos: PUBLICAS (sin verificarAccessToken), cualquiera puede ver la tienda
import { Router } from 'express';

export default function productoRoutes(productoController) {
    const router = Router();

    router.get('/', productoController.listar());                                   // GET /api/productos
    router.get('/secciones', productoController.listarSecciones());                 // GET /api/productos/secciones
    router.get('/genero/:genero', productoController.listarPorGenero());            // GET /api/productos/genero/hombre
    router.get('/genero/:genero/seccion/:idSeccion', productoController.listarPorGenero());   // GET /api/productos/genero/mujer/seccion/chandal

    return router;
}
