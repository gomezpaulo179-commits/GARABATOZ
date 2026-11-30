//CONTROLADOR del cliente: sus datos (y en otras fases: direcciones, pedidos...)
//todas sus rutas son PRIVADAS: antes pasan por AuthController.verificarAccessToken(), que deja el id en req.idCliente
//      router ----> verificarAccessToken ----> ClienteController ----> DbService ======> MongoDB Atlas
import DbService from '../services/DbService.js';
import Cliente from '../models/Cliente.js';

export default class ClienteController {
    constructor(dbService) {
        this.dbService = dbService;
    }

    //GET /api/cliente/perfil   (ruta protegida: sirve para comprobar que el token funciona)
    obtenerPerfil() {
        return async (req, res) => {
            try {
                //el idCliente NO viene en la url ni en el body: lo ha sacado el middleware del token
                const clienteBd = await this.dbService.findOne('clientes', { _id: DbService.toObjectId(req.idCliente) });
                if (!clienteBd) {
                    return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado' });
                }
                res.status(200).json({ ok: true, cliente: Cliente.aPublico(clienteBd) });

            } catch (error) {
                console.error('error en obtenerPerfil:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error en el servidor al obtener el perfil' });
            }
        };
    }
}
