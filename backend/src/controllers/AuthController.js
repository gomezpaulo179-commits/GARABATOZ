//CONTROLADOR de autenticacion: registro, login y verificarAccessToken (middleware)
//      router ----> AuthController ----> DbService ======> MongoDB Atlas
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import Cliente from '../models/Cliente.js';

export default class AuthController {
    constructor(dbService) {
        this.dbService = dbService;
    }

    //POST /api/auth/registro
    //body: { nombre, apellidos, email, password, telefono?, aceptaPrivacidad, aceptaNovedades? }
    registro() {
        return async (req, res) => {
            try {
                const { nombre, apellidos, email, password, telefono, aceptaPrivacidad, aceptaNovedades } = req.body ?? {};   // ?? {} por si llega sin body

                //1. VALIDAR: nunca te fies de lo que llega del cliente (se puede saltar el formulario y mandar cualquier cosa)
                const error = this._validarRegistro({ nombre, apellidos, email, password, aceptaPrivacidad });
                if (error) {
                    return res.status(400).json({ ok: false, mensaje: error });
                }

                //2. CIFRAR la password con bcrypt: en mongo nunca se guarda la password real, solo su "huella" (hash)
                //   el 10 es el coste: cuantas veces se repite el cifrado (mas alto = mas seguro pero mas lento)
                const passwordCifrada = await bcrypt.hash(password, 10);

                //3. CONSTRUIR el cliente con el modelo (aqui el email ya queda en minusculas y sin espacios)
                const cliente = Cliente.crear({ nombre, apellidos, email, password: passwordCifrada, telefono, aceptaNovedades: aceptaNovedades === true });

                //4. COMPROBAR que el email no esta ya registrado
                const existe = await this.dbService.findOne('clientes', { 'cuenta.email': cliente.cuenta.email });
                if (existe) {
                    return res.status(409).json({ ok: false, mensaje: 'Ya existe una cuenta con ese email' });
                }

                //5. GUARDAR en mongo
                const resultado = await this.dbService.insertOne('clientes', cliente);

                //6. RESPONDER (sin mandar nunca la password de vuelta)
                res.status(201).json({ ok: true, mensaje: 'Cuenta creada correctamente', idCliente: resultado.insertedId });

            } catch (error) {
                console.error('error en registro:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error en el servidor al crear la cuenta' });
            }
        };
    }

    //POST /api/auth/login
    //body: { email, password }
    login() {
        return async (req, res) => {
            try {
                const { email, password } = req.body ?? {};

                //1. VALIDAR que llegan los dos datos
                if (!email?.trim() || !password) {
                    return res.status(400).json({ ok: false, mensaje: 'El email y la contraseña son obligatorios' });
                }

                //2. BUSCAR el cliente por email (en minusculas, igual que se guardo en el registro)
                const clienteBd = await this.dbService.findOne('clientes', { 'cuenta.email': email.trim().toLowerCase() });

                //3. COMPROBAR la password: bcrypt.compare calcula la "huella" de lo escrito y la compara con la guardada.
                //   Si el email no existe O la password no coincide, damos el MISMO mensaje: asi no damos pistas
                //   a nadie sobre que emails estan registrados
                const passwordCorrecta = clienteBd ? await bcrypt.compare(password, clienteBd.cuenta.password) : false;
                if (!passwordCorrecta) {
                    return res.status(401).json({ ok: false, mensaje: 'Email o contraseña incorrectos' });
                }

                //4. FIRMAR el token JWT ("pulsera del festival"): lleva dentro el idCliente y caduca en 1 dia
                const accessToken = jwt.sign(
                    { idCliente: clienteBd._id.toString() },   // payload: lo que va DENTRO del token (nunca datos secretos)
                    config.jwt.secreto,                        // el "sello" del .env
                    { expiresIn: config.jwt.duracion }
                );

                //5. RESPONDER con el token y los datos del cliente SIN la password
                res.status(200).json({ ok: true, mensaje: 'Sesion iniciada', accessToken, cliente: Cliente.aPublico(clienteBd) });

            } catch (error) {
                console.error('error en login:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error en el servidor al iniciar sesion' });
            }
        };
    }

    //MIDDLEWARE que protege las rutas privadas: comprueba la "pulsera" (token JWT) antes de dejar pasar.
    //es ESTATICO (como pide el profe) porque no necesita ni dbService ni nada de la instancia, y asi se puede
    //usar en cualquier fichero de rutas sin crear un AuthController: AuthController.verificarAccessToken()
    //uso:  router.get('/perfil', AuthController.verificarAccessToken(), clienteController.obtenerPerfil());
    static verificarAccessToken() {
        return (req, res, next) => {
            try {
                //1. el token llega en la cabecera:   Authorization: Bearer eyJhbGciOi...
                const cabecera = req.headers['authorization'] || '';
                if (!cabecera.startsWith('Bearer ')) throw new Error('no se ha enviado el accessToken del login');

                //2. quitamos "Bearer " (7 caracteres) y nos quedamos con el token
                const accessToken = cabecera.slice(7);

                //3. jwt.verify comprueba la firma con el JWT_SECRET y que no haya caducado.
                //   si alguien ha tocado el token o ha caducado, LANZA un error y saltamos al catch
                const payload = jwt.verify(accessToken, config.jwt.secreto);

                //4. dejamos el idCliente en req para que lo use el controlador que va despues
                //   (por eso el idCliente NUNCA va en la url: sale del token, que no se puede falsificar)
                req.idCliente = payload.idCliente;

                //5. next() = "todo bien, pasa al siguiente" (el controlador de la ruta)
                next();

            } catch (error) {
                const mensaje = error.name === 'TokenExpiredError'
                    ? 'La sesion ha caducado, vuelve a iniciar sesion'
                    : 'Acceso no autorizado: ' + (error.name === 'JsonWebTokenError' ? 'token no valido' : error.message);
                res.status(401).json({ ok: false, mensaje });
            }
        };
    }

    //metodo "privado" (por convenio empieza por _): devuelve el texto del primer error, o null si todo esta bien
    _validarRegistro({ nombre, apellidos, email, password, aceptaPrivacidad }) {
        if (!nombre?.trim() || !apellidos?.trim()) return 'El nombre y los apellidos son obligatorios';
        if (!email?.trim()) return 'El email es obligatorio';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'El email no tiene un formato valido';
        if (!password || password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
        if (aceptaPrivacidad !== true) return 'Debes aceptar la politica de privacidad';
        return null;
    }
}
