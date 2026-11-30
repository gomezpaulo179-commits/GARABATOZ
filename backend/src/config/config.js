//lee las variables del .env y las deja en un unico objeto para usarlas en todo el proyecto
import 'dotenv/config';

const config = {
    puerto: process.env.PORT || 3000,
    urlFrontend: process.env.FRONTEND_URL || 'http://localhost:4200',
    mongo: {
        uri: process.env.MONGODB_URI,
        nombreDb: process.env.MONGODB_DB || 'garabatoz'
    },
    jwt: {
        secreto: process.env.JWT_SECRET,        // "sello" con el que se firman los tokens
        duracion: '1d'                          // el token caduca en 1 dia: luego hay que volver a hacer login
    }
};

if (!config.mongo.uri) {
    throw new Error('falta MONGODB_URI en el archivo .env');
}
if (!config.jwt.secreto) {
    throw new Error('falta JWT_SECRET en el archivo .env');
}

export default config;
