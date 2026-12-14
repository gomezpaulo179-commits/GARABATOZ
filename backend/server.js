//punto de entrada del servidor nodejs de GARABATOZ
import express from 'express';
import cors from 'cors';
import config from './src/config/config.js';
import DbService from './src/services/DbService.js';
import EstadoController from './src/controllers/EstadoController.js';
import estadoRoutes from './src/routes/estadoRoutes.js';
import AuthController from './src/controllers/AuthController.js';
import authRoutes from './src/routes/authRoutes.js';
import ClienteController from './src/controllers/ClienteController.js';
import clienteRoutes from './src/routes/clienteRoutes.js';
import ProductoController from './src/controllers/ProductoController.js';
import productoRoutes from './src/routes/productoRoutes.js';

const app = express();

//---------------- middlewares globales ----------------
app.use(cors({ origin: config.urlFrontend }));   // solo dejamos entrar peticiones de nuestro angular
app.use(express.json());                          // para poder leer el body en JSON (req.body)

//---------------- servicios y controladores ----------------
const dbService = new DbService(config.mongo.uri, config.mongo.nombreDb);
const estadoController = new EstadoController(dbService);
const authController = new AuthController(dbService);
const clienteController = new ClienteController(dbService);
const productoController = new ProductoController(dbService);

//---------------- rutas ----------------
app.use('/api/estado', estadoRoutes(estadoController));
app.use('/api/auth', authRoutes(authController));
app.use('/api/cliente', clienteRoutes(clienteController));
app.use('/api/productos', productoRoutes(productoController));

//---------------- arranque: primero mongo, luego el servidor ----------------
try {
    await dbService.conectar();
    app.listen(config.puerto, () => console.log(`servidor GARABATOZ en http://localhost:${config.puerto}`));
} catch (error) {
    console.error('no se pudo conectar a MongoDB Atlas:', error.message);
    process.exit(1);
}
