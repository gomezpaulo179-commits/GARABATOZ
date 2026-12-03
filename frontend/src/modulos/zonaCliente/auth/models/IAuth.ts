//MODELOS del login y registro: lo que se MANDA a nodejs y lo que nodejs RESPONDE
//   (tienen que coincidir con lo que esperan/devuelven los endpoints de AuthController.js)
import { ICliente } from '../../_shared_/models/ICliente';

//---------- lo que se manda ----------

//body de POST /api/auth/registro
export interface IDatosRegistro {
    nombre: string;
    apellidos: string;
    email: string;
    password: string;
    telefono?: string;          // el ? = opcional
    aceptaPrivacidad: boolean;
    aceptaNovedades?: boolean;
}

//body de POST /api/auth/login
export interface IDatosLogin {
    email: string;
    password: string;
}

//---------- lo que se recibe ----------

//todas las respuestas de nodejs llevan ok y mensaje
export interface IRespuestaApi {
    ok: boolean;
    mensaje: string;
}

//respuesta 201 del registro
export interface IRespuestaRegistro extends IRespuestaApi {
    idCliente: string;
}

//respuesta 200 del login
export interface IRespuestaLogin extends IRespuestaApi {
    accessToken: string;        // la "pulsera" JWT
    cliente: ICliente;
}
