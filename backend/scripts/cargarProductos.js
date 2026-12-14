//SCRIPT para llenar la coleccion "productos" de MongoDB Atlas con los productos de prueba.
//No forma parte del servidor: se ejecuta a mano, una vez, desde la carpeta backend:
//
//      npm run cargar-productos               -> solo carga si la coleccion esta vacia
//      npm run cargar-productos -- --reiniciar -> BORRA los productos que haya y los vuelve a cargar
//
//Usa lo mismo que el servidor: config.js (lee el .env), DbService y el modelo Producto.
import config from '../src/config/config.js';
import DbService from '../src/services/DbService.js';
import Producto from '../src/models/Producto.js';
import { productosPrueba } from '../src/datos/productosPrueba.js';

//la logica va en una funcion que recibe el dbService (asi se puede probar sin conectarse a Atlas)
export async function cargarProductos(dbService, reiniciar) {
    const existentes = await dbService.find('productos');

    if (existentes.length > 0 && !reiniciar) {
        return `Ya hay ${existentes.length} productos. No se carga nada (usa --reiniciar para borrarlos y cargar de nuevo).`;
    }
    if (reiniciar) {
        const borrados = await dbService.deleteMany('productos', {});
        console.log(`borrados ${borrados.deletedCount} productos`);
    }

    //cada producto pasa por Producto.crear(): si alguno esta mal escrito, salta el error antes de guardar nada
    const documentos = productosPrueba.map(datos => Producto.crear(datos));
    const resultado = await dbService.insertMany('productos', documentos);
    return `Cargados ${resultado.insertedCount} productos en la coleccion "productos".`;
}

//---------- ejecucion ----------
//import.meta.main = true solo cuando este archivo se lanza directamente con node (npm run cargar-productos),
//no cuando otro archivo lo importa para usar cargarProductos()
if (import.meta.main) {
    const dbService = new DbService(config.mongo.uri, config.mongo.nombreDb);
    try {
        await dbService.conectar();
        console.log(await cargarProductos(dbService, process.argv.includes('--reiniciar')));
    } catch (error) {
        console.error('error al cargar los productos:', error.message);
        process.exitCode = 1;
    } finally {
        await dbService.desconectar();
    }
}
