//RUTAS del cliente: todas PRIVADAS, por eso llevan delante el middleware que comprueba el token
import { Router } from 'express';
import AuthController from '../controllers/AuthController.js';

export default function clienteRoutes(clienteController) {
    const router = Router();

    //             url           middleware (portero)                  controlador
    router.get('/perfil', AuthController.verificarAccessToken(), clienteController.obtenerPerfil());   // GET /api/cliente/perfil

    return router;
}
