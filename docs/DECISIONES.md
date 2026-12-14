# DECISIONES DEL PROYECTO GARABATOZ

Aquí está **cada decisión** tomada en el proyecto, **por qué** se tomó y qué otra opción se descartó.
Sirve para poder defender el proyecto delante del profe.

Cada decisión indica quién la tomó:
- **[Paulo]**: la decidí yo.
- **[Propuesta]**: la propuso Claude y la aprobé.
- **[Técnica]**: detalle técnico que tomó Claude al programar (se puede cambiar si no me convence).

---

## Índice

1. [Decisiones generales del proyecto](#1-decisiones-generales-del-proyecto)
2. [Base de datos](#2-base-de-datos)
3. [Backend (Node)](#3-backend-node)
4. [Frontend (Angular)](#4-frontend-angular)
5. [Diseño](#5-diseño)
6. [APIs](#6-apis)
7. [Seguridad](#7-seguridad)

---

## 1. Decisiones generales del proyecto

### 1.1 Angular + Node + MongoDB [Paulo]
- **Por qué:** es lo que pidió el proyecto y lo que estamos dando en clase.

### 1.2 Dos carpetas separadas: `frontend/` y `backend/` [Propuesta]
- **Por qué:** son dos programas distintos que se arrancan por separado (puerto 4200 y puerto 3000).
  Separados se ve claro qué es del cliente y qué del servidor, y cada uno tiene su propio `package.json`.
- **Descartado:** meterlo todo mezclado en una carpeta → lío de dependencias y de archivos.

### 1.3 Copiar la estructura de carpetas de PcComponentes [Propuesta]
- **Qué:** `modulos/_shared_`, `modulos/zonaCliente`, `modulos/zonaTienda`, cada uno con `models/`, `views/`, `controllers/`.
- **Por qué:** ya la conozco de clase y es la que usa el profe, así le resulta familiar al corregir.

### 1.4 MVC en los dos lados (vista ↔ controlador ↔ servicio) [Propuesta]
- **Por qué:** es obligatorio según la corrección del examen
  ("todos los proyectos siguen la arquitectura MVC... el código debe seguir esta implementación").
- Además separa responsabilidades: si algo falla sé dónde mirar.

### 1.5 Trabajar por fases y consultar antes de cada una [Paulo]
- **Por qué:** quiero entender lo que se hace y poder cambiar cosas antes de que estén programadas.
- **Orden de las fases:** primero lo que todo lo demás necesita (conexión → login → productos → carrito → envíos → pago),
  luego las APIs "extra" y al final el diseño. El diseño va al final porque cambiar colores no rompe nada,
  pero cambiar la lógica cuando ya hay diseño sí da trabajo doble.

### 1.6 Llevar un `SEGUIMIENTO.md` y este `DECISIONES.md` [Paulo]
- **Por qué:** para entender cada cosa y poder explicarla en la defensa.

### 1.6.0 Documentación en `docs/`: PLAN, SEGUIMIENTO y DECISIONES [Propuesta]
- **Qué:** los documentos van en la carpeta `docs/` y en la raíz solo queda el `README.md`, que enlaza a ellos.
  - `PLAN.md` → todos los pasos y su estado (casillas que GitHub muestra marcadas).
  - `SEGUIMIENTO.md` → diario con la explicación de lo hecho.
  - `DECISIONES.md` → por qué se decidió cada cosa.
- **Por qué:** cada información está en **un solo sitio**. Antes el plan estaba repetido en dos apartados de
  `SEGUIMIENTO.md`; si se repite, tarde o temprano una copia se queda sin actualizar y se contradicen.
- **Descartado:** tablero en GitHub Projects → queda muy bien, pero hay que mantenerlo aparte en la web.

### 1.6.1 Sin emojis en el código ni en la documentación [Paulo]
- **Qué:** ningún emoji en el código (`console.log`, mensajes, HTML, comentarios) ni en la documentación (`.md`).
- **Por qué:** decisión de Paulo; el código queda más limpio y profesional (y algunas terminales no los muestran bien).

### 1.6.2 Sin archivos ni configuración que no se usen [Paulo]
- **Qué:** se quitaron el README de ejemplo de Angular, `app.css` (vacío) y toda la configuración de tests automáticos
  (`tsconfig.spec.json`, `vitest`, `jsdom`, script y bloque `test`).
- **Por qué:** proyecto limpio; lo que no se usa solo confunde.
- **Si el profe pide tests más adelante**, habría que volver a añadir esa configuración.
- **Los `package-lock.json` sí se suben a git:** fijan las versiones exactas para que todos los ordenadores instalen lo mismo.

### 1.7 Catálogo: ropa ancha, gorras y chándal, sin cadenas [Paulo]
- **Por qué:** es el estilo de la marca (raperos de los 2000) pero no quiero vender joyería.

---

## 2. Base de datos

### 2.1 MongoDB Atlas en vez de Mongo local [Paulo]
- **Por qué:** está en la nube y es gratis. Funciona desde cualquier PC (casa, clase) sin instalar MongoDB,
  y el profe puede probarlo igual.
- **Descartado:** Mongo local → habría que instalarlo en cada ordenador donde se pruebe.

### 2.2 Driver nativo (`mongodb`) en vez de Mongoose [Propuesta]
- **Por qué:** en la corrección del examen el profe usa `this.dbService.updateOne('clientes', ...)` y `ObjectId`,
  que es el driver nativo. Hacerlo igual que él = menos sorpresas al corregir.
- **Descartado:** Mongoose → más "mágico" (esquemas, validaciones automáticas), pero es otra forma de trabajar
  que no hemos visto con el profe.

### 2.3 Una clase `DbService` como único punto de acceso a Mongo [Propuesta]
- **Por qué:** igual que el `dbService` del profe. Si algún día cambio de base de datos,
  solo toco este archivo y no todos los controladores.

### 2.3.1 Modelo `Cliente` como clase con método estático `crear()` [Técnica]
- **Por qué:** sin Mongoose no hay esquemas; esta clase garantiza que todos los clientes tienen los mismos campos.
- **Misma forma que PcComponentes** (`cliente.cuenta.email`, `fechaCreacion` en milisegundos...) y que la consulta del profe
  (`{ 'cuenta.email': ... }`).
- **Email en minúsculas y sin espacios** [Paulo] → así la comprobación de "este email ya existe" (paso 2) funciona aunque cambien las mayúsculas.
  - Matiz: el estándar SMTP (RFC 5321) dice que la parte de antes de la @ *puede* distinguir mayúsculas,
    pero desaconseja aprovecharlo y casi ningún proveedor lo hace (Gmail, Outlook... tratan `Smith` y `smith` igual).
    Por eso normalizar a minúsculas es lo habitual.
  - Descartado: guardar el email tal cual y comparar sin mayúsculas al buscar → más "correcto" pero más complicado en Mongo.
- **Campos del registro:** nombre, apellidos, email, contraseña, teléfono (opcional) y casilla de novedades.
  La casilla de privacidad es obligatoria pero no se guarda: sin marcarla no se puede registrar.

### 2.3.2 Modelo `Producto` [Propuesta]
- **Secciones** [Paulo]: camisetas, sudaderas, pantalones anchos, chándal y gorras (sin cadenas).
  Están en una lista `SECCIONES` en el modelo de Node: un solo sitio; el frontend se las pide a Node.
  Cada una tiene `id` sin espacios ni tildes (va en la URL) y `nombre` para enseñar.
- **Precio en céntimos (entero):** evita los errores de los decimales al sumar (`0.1 + 0.2 = 0.30000000000000004`)
  y es como trabaja Stripe. Se divide entre 100 solo para enseñarlo.
- **Stock por talla:** para saber qué tallas están agotadas.
- **`activo` en vez de borrar productos:** los pedidos antiguos los siguen necesitando.
- **`crear()` valida sección, género y precio** y lanza un error si están mal.
- **Género (`hombre` o `mujer`) en una lista `GENEROS`** [Paulo]: sin unisex. Las 7 prendas de prueba que eran unisex se
  repartieron entre hombre y mujer (9 y 8) para que las dos partes tengan todas las secciones.
- **Tallas de mujer XS–L y de hombre S–XL** en los datos de prueba.

### 2.3.3 Productos de prueba con un script aparte [Técnica]
- **Un script (`npm run cargar-productos`) y no un endpoint:** cargar datos de prueba es una tarea de una vez;
  si fuera un endpoint, cualquiera podría llamarlo desde internet.
- **No duplica:** si ya hay productos, no hace nada salvo que se le diga `--reiniciar`.
- **Los datos en un archivo aparte (`src/datos/productosPrueba.js`)** y la lógica en el script: cambiar o añadir
  prendas no obliga a tocar el código.
- **Algunas tallas con stock 0 a propósito:** para probar cómo se ven las agotadas.
- **Mientras no haya panel de administración**, esta es la forma de meter productos.

### 2.4 Configuración del cluster: Free (M0), AWS, París, sin datos de ejemplo [Propuesta]
- **Free:** 0 €, de sobra para un proyecto de clase (512 MB).
- **París:** una de las regiones más cercanas a España → menos tiempo de respuesta.
- **Sin "Preload sample dataset":** los datos de ejemplo ocupan espacio de los 512 MB y no los vamos a usar.
- **"Automate security setup" marcado:** crea el usuario y da acceso desde mi IP sin tener que hacerlo a mano.

### 2.5 Contraseña de la base de datos solo con letras y números [Propuesta]
- **Por qué:** la contraseña va dentro de la cadena `mongodb+srv://usuario:contraseña@...`.
  Símbolos como `@ # / :` tienen significado en una URL y romperían la conexión.

### 2.6 Base de datos llamada `garabatoz` [Propuesta]
- **Por qué:** nombre claro. Se cambia en el `.env` (`MONGODB_DB`) sin tocar código.

---

## 3. Backend (Node)

### 3.1 Express 5 [Técnica]
- **Por qué:** es el framework más usado para APIs en Node y el que se ve en clase. La versión 5 es la actual
  y captura sola los errores de las funciones `async`.

### 3.2 `"type": "module"` (usar `import` en vez de `require`) [Técnica]
- **Por qué:** es la forma moderna de JavaScript y la misma sintaxis que en Angular, así no mezclo dos estilos.

### 3.3 Carpetas `config / routes / controllers / services / models` [Técnica]
- **Por qué:** cada capa tiene una sola tarea:
  - `routes` → qué URL va a qué método (sin lógica).
  - `controllers` → la lógica.
  - `services` → hablar con fuera (Mongo, APIs externas).
  - `models` → la forma de los datos.
  - `config` → leer el `.env`.

### 3.4 Los métodos del controlador DEVUELVEN la función `(req, res)` [Técnica]
- **Qué:** `router.get('/', estadoController.comprobarEstado())` (con paréntesis).
- **Por qué:** es exactamente el patrón que el profe pone en la corrección. Además permite meter
  middlewares delante, como `AuthController.verificarAccessToken()`.

### 3.5 Pasar el `dbService` al controlador por el constructor (inyección de dependencias) [Técnica]
- **Por qué:** así hay **una sola conexión** a Mongo para todo el servidor, creada en `server.js`.
  Si cada controlador creara la suya, se abrirían conexiones de más.

### 3.6 Conectar a Mongo ANTES de arrancar el servidor [Técnica]
- **Por qué:** un servidor sin base de datos no sirve. Si Atlas falla, el proceso para con un mensaje claro
  (`no se pudo conectar a MongoDB Atlas`) en vez de arrancar y fallar en cada petición.

### 3.7 `config.js` que lee el `.env` y avisa si falta `MONGODB_URI` [Técnica]
- **Por qué:** todo el proyecto lee la configuración de un solo sitio. Si se me olvida el `.env`,
  me entero nada más arrancar con un error que dice exactamente qué falta.

### 3.8 Endpoint de prueba `GET /api/estado` [Técnica]
- **Por qué:** comprobar de una vez que funcionan Angular → Node → Atlas antes de programar nada más.
  Si el login fallara, sabríamos que no es culpa de la conexión.

### 3.8.1 Registro: validar en el servidor y responder con códigos HTTP [Técnica]
- **Validación en Node aunque Angular también valide:** cualquiera puede saltarse el formulario y llamar al endpoint.
- **Códigos HTTP** (201, 400, 409, 500): el frontend sabe qué pasó mirando el número, y es lo estándar en una API REST.
- **Email duplicado → 409 Conflict** (y no 400): los datos están bien escritos, pero chocan con uno que ya existe.
- **Password mínimo 8 caracteres:** mínimo razonable para una web de clase.
- **`aceptaPrivacidad` obligatoria pero no se guarda:** si no la acepta no hay cuenta, así que guardarla no aporta nada.
- **Nunca se devuelve la password** en la respuesta.
- **Contraseña sin cifrar solo durante el paso 2** (se cifra en el paso 3): para ir por pasos pequeños. Solo se prueba con contraseñas inventadas.

### 3.8.2 Contraseñas cifradas con `bcryptjs` y coste 10 [Técnica]
- **bcrypt** es el algoritmo estándar para guardar contraseñas: lento a propósito y con sal aleatoria.
- **`bcryptjs` en vez de `bcrypt`:** hacen lo mismo y tienen las mismas funciones (`hash`, `compare`), pero `bcryptjs`
  está escrito solo en JavaScript. `bcrypt` necesita compilar código C++ al instalarse, y en Windows a veces falla
  si no tienes las herramientas de compilación. `bcryptjs` se instala siempre sin problemas (es algo más lento, no se nota).
- **Coste 10:** valor habitual; seguro y rápido para el usuario (décimas de segundo).
- **Descartado:** cifrados "reversibles" o hashes rápidos como MD5/SHA → se pueden revertir o probar millones por segundo.

### 3.8.3 Login con JWT [Propuesta] + [Técnica]
- **JWT y no sesiones en el servidor:** el servidor no guarda nada; el cliente enseña el token en cada petición.
  Es lo que usa el profe en la corrección (`verificarAccessToken` con `Bearer`).
- **Duración de 1 día** [Paulo]: equilibrio entre comodidad y seguridad.
- **Dentro del token solo el `idCliente`:** el contenido de un JWT se puede leer, solo la firma lo protege.
- **Mismo mensaje (401) si el email no existe o la contraseña falla:** no revelar qué emails están registrados.
- **`JWT_SECRET` en el `.env`:** quien la tenga puede fabricar tokens válidos de cualquier cliente.
- **`Cliente.aPublico()` en el modelo:** un único sitio que decide qué datos del cliente salen hacia el frontend (nunca la password).
- **Paquete `jsonwebtoken`:** el más usado en Node para crear y verificar JWT.

### 3.8.4 Middleware `verificarAccessToken` estático en `AuthController` [Propuesta]
- **Estático y devolviendo `(req, res, next)`:** es exactamente lo que pide el profe en la corrección del examen.
  Se escribe una vez y se pone delante de cualquier ruta privada.
- **`idCliente` en `req.idCliente`, sacado del token:** nunca en la URL (el profe lo marcó como error en el examen).
- **Token en la cabecera `Authorization: Bearer <token>`:** es el estándar para APIs con JWT.
- **Mensajes distintos para "sesión caducada"** y "token no válido": el frontend podrá pedir que vuelva a iniciar sesión.
- **Ruta de prueba `GET /api/cliente/perfil` en un `ClienteController` nuevo:** las rutas del cliente (perfil, direcciones,
  pedidos) van en su propio controlador, no en `AuthController`, que solo se ocupa de registrar, iniciar sesión y comprobar tokens.

### 3.8.5 `GET /api/productos` público y en su propio controlador [Técnica]
- **Pública (sin token):** se puede ver la tienda sin cuenta [Paulo, decisión 4.4.5].
- **`ProductoController` aparte:** cada tema (auth, cliente, productos) tiene su controlador y su archivo de rutas.
- **Solo productos activos y ordenados por Mongo** (`sort`), no en Node: la base de datos lo hace más rápido.
- **Sección en la ruta (`/seccion/:idSeccion`) y no como `?seccion=`:** es una "página" distinta de la tienda, y la URL
  queda clara. Si no existe, 404.
- **`GET /api/productos/secciones`:** Angular pide las secciones a Node; así solo están escritas en el modelo.
- **`_buscarActivos()`:** la consulta (activos + orden) escrita una sola vez para todas las rutas.
- **Rutas por género `/genero/:genero` y `/genero/:genero/seccion/:idSeccion` con un solo método:** filtra por ese género
  usando la lista `GENEROS` del modelo. Cualquier otro género da 404.

### 3.9 Todas las rutas empiezan por `/api` [Técnica]
- **Por qué:** distingue claramente las peticiones de datos de las páginas, y es lo que usa el proxy de Angular.

### 3.10 `nodemon` para desarrollo [Técnica]
- **Por qué:** reinicia el servidor solo al guardar un archivo. Sin él habría que parar y arrancar a mano cada vez.

---

## 4. Frontend (Angular)

### 4.1 Angular 22 (última versión), sin SSR [Propuesta]
- **Por qué:** la misma versión que el proyecto de PcComponentes.
  SSR (renderizar en el servidor) no hace falta para este proyecto y complica la configuración.

### 4.2 Proxy (`proxy.conf.json`) en vez de escribir `http://localhost:3000` [Técnica]
- **Por qué:** en el código solo pongo `/api/...`. Si el servidor cambia de dirección, cambio un archivo y no todos los servicios.
  Además evita problemas de CORS durante el desarrollo.

### 4.3 Los servicios van en `_shared_/services/` [Técnica]
- **Por qué:** el proyecto de PcComponentes no tenía carpeta de servicios. Los pongo en `_shared_`
  porque los usan varias zonas (por ejemplo, `ClienteService` lo usarán el login, las direcciones y los pedidos).

### 4.4 Controladores como clases `@Injectable()` dadas en `providers` de cada vista [Técnica]
- **Por qué:** en Angular no existe "controlador" como tal (el componente hace de todo). Para cumplir el MVC del profe,
  saco la lógica a una clase aparte. Al ponerla en `providers` de la vista, **cada vista tiene su propio controlador**
  y se borra al salir de ella.
- **Descartado:** meter la lógica en el `.ts` del componente → funciona, pero no sería MVC.

### 4.4.1 Un único servicio para TODAS las peticiones: `ApiService` [Paulo]
- **Qué:** `_shared_/services/ApiService.ts` es el único archivo del frontend que usa `HttpClient`.
  Estado, registro, login y, más adelante, productos, carrito, direcciones y pedidos: todo sale de ahí.
- **Por qué:** lo pidió el profe: centralizar las peticiones en un único servicio. Ya se cumplía que vistas y
  controladores no hicieran peticiones, pero estaban repartidas en dos servicios (`EstadoService` y `ClienteService`).
- **URL base `/api` escrita una sola vez** dentro del servicio: si cambia la dirección del servidor, se toca una línea.
- **Métodos agrupados por tema** con comentarios, para que siga siendo fácil de leer cuando crezca.
- **Nombre `ApiService`** [Paulo]: el más habitual; dice que es "el servicio que habla con la API".
- **Descartado:** un servicio por tema (`ClienteService`, `ProductoService`...). Es lo más común en Angular,
  pero el profe pide un único servicio.

### 4.4.2 Modelos con `interface` y separados por zona [Técnica]
- `ICliente`/`ICuenta` en `zonaCliente/_shared_/models` (los usa toda la zona del cliente);
  `IAuth` (datos y respuestas de login/registro) en `zonaCliente/auth/models` (solo los usa el login).
  Misma organización que PcComponentes.
- **`interface` y no `class`:** solo describen la forma de los datos que llegan en JSON; no hace falta crear objetos con `new`.
- **Sin `password` en `ICuenta`:** Node nunca la manda; si estuviera en el tipo, parecería que sí.
- **`IRespuestaApi` con `ok` y `mensaje` y las demás la extienden:** todas las respuestas de Node tienen esa forma.
- **Prefijo `I` en el nombre de la interfaz y del archivo** (`ICliente` en `ICliente.ts`) [Paulo]: la `I` indica que es una
  *interface* y no una clase. La guía oficial de Angular no la recomienda y en PcComponentes los archivos iban sin `I`
  (`Cuenta.ts` con `ICuenta` dentro), pero se decidió dejarlo así y seguir igual en el resto del proyecto.

### 4.4.3 Vista de login/registro: una sola página con dos modos [Propuesta]
- **Una página `/login` que cambia entre "Iniciar sesión" y "Crear cuenta"**, como en PcComponentes, en vez de dos páginas.
- **Cajas definidas en una lista (`ICajaTexto`) y pintadas con `@for`**, igual que `cajasTexto` en PcComponentes.
- **El estado (modo y cajas visibles) en `LoginRegistroController`**, no en el componente: así se respeta el MVC del profe.
- **`cajasVisibles` como `computed`**: se recalcula solo al cambiar de modo.
- **Caja "Repetir contraseña" solo en el frontend:** Node no la necesita; se comprobará en el controlador (paso 2.8).
- **Sin imagen lateral ni reCaptcha** (que sí había en PcComponentes): no hacen falta para el proyecto.
- **Modo oscuro de Bootstrap (`data-bs-theme="dark"`)** para las cajas; el estilo grafiti llega en la fase 8.

### 4.4.4 Cabecera común con "Iniciar sesión" arriba a la derecha [Paulo]
- **Qué:** una cabecera en `app.html`, encima del `<router-outlet />`, que sale en todas las páginas.
- **Por qué:** es donde se busca la cuenta en cualquier tienda, y el inicio queda libre para los productos.
- **En `_shared_/views` y sin controlador:** es de toda la web y, de momento, solo tiene enlaces.

### 4.4.5 Se pide iniciar sesión al añadir al carrito, no antes [Paulo]
- **Qué:** se puede ver el catálogo sin cuenta. Al pulsar "añadir al carrito" sin haber iniciado sesión,
  se lleva al cliente a `/login` y, al terminar, vuelve al producto.
- **Por qué:** el cliente mira primero sin obligaciones, y el carrito queda siempre ligado a una cuenta
  (más sencillo: no hay que juntar un carrito "anónimo" con el de la cuenta al iniciar sesión).
- **Alternativa valorada:** dejar añadir al carrito sin cuenta y pedirla solo al pagar (como hace PcComponentes).
  Corta menos al cliente, pero es más complicado: habría que guardar el carrito sin cuenta y unirlo después.

### 4.4.6 Formulario de login/registro [Técnica]
- **Comprobar en el navegador y también en Node:** en el navegador para avisar al momento; en Node porque el navegador se puede saltar.
- **Al crear la cuenta se inicia sesión directamente:** un paso menos para el cliente.
- **Volver a la página de origen con `?volver=` en la URL:** lo usará el carrito (fase 4) para volver al producto.
- **Se espera 1,5 s antes de volver:** para que se vea el mensaje de bienvenida.
- **Datos del formulario en un signal con un objeto (`Record<string, string>`)** y no con `FormsModule`/`ReactiveForms`:
  sigue el estilo de PcComponentes (`ChangeFormData(id, valor)`) y encaja con las cajas definidas en una lista.
- **Contraseñas sin `trim`:** un espacio puede ser parte de la contraseña.

### 4.4.7 La sesión: `SesionService`, `localStorage`, token en `ApiService` y `sesionGuard` [Técnica]
- **`SesionService` aparte de `ApiService`:** uno guarda la sesión y el otro hace las peticiones. `SesionService` no hace
  ninguna petición, así que se sigue cumpliendo que todas salen de `ApiService`.
- **`localStorage` para que la sesión sobreviva a recargar:** el token caduca en 1 día igualmente.
  - **Riesgo conocido:** si la web tuviera un fallo de seguridad que permitiera ejecutar JavaScript ajeno (XSS),
    ese código podría leer el token. La alternativa más segura son *cookies* `HttpOnly` que JavaScript no puede leer,
    pero complican bastante el backend (CORS con credenciales, protección CSRF). Para este proyecto se elige `localStorage`,
    que es lo que se ve en clase, y se limita el daño con la caducidad de 1 día.
- **Signals de solo lectura hacia fuera (`asReadonly`):** solo `SesionService` puede iniciar o cerrar sesión.
- **Comprobar `exp` del token al arrancar:** para no enseñar "Hola, Paulo" con un token que ya no vale. Node sigue siendo quien decide.
- **El token lo añade `ApiService` (`_cabecerasConToken`) y no un *interceptor*:** el profe pide que todas las peticiones
  estén en un único servicio; así lo relacionado con las peticiones (URL base y token) está en ese mismo archivo.
- **`sesionGuard` en las páginas privadas:** es comodidad (no enseñar páginas que van a fallar), no seguridad; la seguridad está en Node.
- **Si Node responde 401 en una página privada, se cierra la sesión y se va al login.**
- **Página "Mi cuenta" adelantada:** hacía falta una página privada para probar el guard y el token; en la fase 5 se completará.

### 4.4.8 Catálogo en `/tienda` y pipe `euros` [Propuesta]
- **Página `/tienda` aparte del inicio:** el inicio queda para la portada de la fase 8 (productos destacados);
  se llega a la tienda con un clic desde el inicio o desde la cabecera.
- **Pipe `euros` en `_shared_/pipes`:** el formato del precio en un solo sitio, para catálogo, ficha, carrito y pedidos.
  Usa `Intl.NumberFormat` del navegador (no hace falta registrar idiomas en Angular).
- **"Agotado" calculado en el controlador** a partir del stock de las tallas: no hace falta guardarlo aparte.
- **Hueco con "GZ" mientras no hay fotos**, siempre cuadrado para que las tarjetas queden iguales.

### 4.4.9 Portada dividida en HOMBRE y MUJER, como Bershka [Paulo]
- **Qué:** al entrar, la pantalla se divide en dos mitades, HOMBRE y MUJER; al pulsar una se ve toda la ropa de ese género,
  con el menú de secciones para filtrar. En el móvil, una mitad encima de la otra.
- **La marca vende para hombre y para mujer, sin ropa unisex** [Paulo]: cada producto tiene un campo `genero: 'hombre' | 'mujer'`
  y sale solo en su parte. (Al principio se decidió incluir unisex en las dos partes; Paulo cambió de idea el mismo día.)
- **El título GARABATOZ en grafiti va grande encima de las dos mitades** [Paulo].
- **Se quita de la portada el aviso verde de "servidor funcionando"** [Paulo]: es una prueba técnica que un cliente no debe ver.
  La ruta `/api/estado` sigue existiendo para comprobar el servidor.
- **Mientras no haya fotos**, cada mitad será un fondo negro con "HOMBRE" / "MUJER" en letra grafiti; cuando estén las fotos
  de la marca, se ponen de fondo. No se usan fotos de Bershka ni de otras marcas.
- **Cambia el plan de la fase 3:** el antiguo paso "menú de secciones" pasa a ser la tienda de cada género con su menú,
  y se añaden tres pasos (género en el modelo, endpoints por género y la portada). La fase 3 pasa de 7 a 10 pasos.
- **Alternativa valorada:** dividir la portada por otra cosa (por ejemplo "Ropa" y "Gorras"). Se elige hombre/mujer por ser lo
  habitual en tiendas de ropa y lo que pidió Paulo.

### 4.4.10 Cómo se hizo la portada dividida [Técnica]
- **La portada no tiene controlador:** solo son el título y dos enlaces, sin estado ni peticiones.
- **Una sola vista de catálogo para hombre y mujer**, con el género como `data` de la ruta: no se repite código.
- **La tienda por género se hizo ya en el paso 3.8** (y no en el 3.9) para que las mitades no llevaran a una página vacía.
- **Se quitan `InicioController`, `IEstado`, `comprobarEstado()`, `obtenerProductos()` y la ruta `/tienda`:** nadie los usaba ya.
  En Node se dejan `/api/estado` y `/api/productos`, útiles para comprobar el servidor y la API a mano.
- **Textos cortos en móvil ("Entrar", "Salir")** para que la cabecera quepa en una línea.
- **Las fotos de fondo de cada mitad quedan preparadas** (comentario en `inicio.css`) para cuando haya fotos propias.

### 4.4.11 Menú de secciones [Paulo] [Técnica]
- **Panel desplegable a la izquierda, no fila de botones** [Paulo]. Se usa el `offcanvas` de Bootstrap: ya trae Esc, fondo y
  accesibilidad probados; hacerlo a mano sería reinventar algo que ya funciona.
- **Las secciones solo se escriben en Node** (`SECCIONES` en `Producto.js`) y Angular las pide. Escribirlas también en Angular
  sería tener la misma lista en dos sitios, y al cambiar una se olvidaría la otra.
- **Se piden una vez y se guardan (caché con `shareReplay(1)` en `ApiService`)**: es información que casi no cambia.
  La caché va en `ApiService` porque es el único sitio que habla con Node.
- **`switchMap` para cambiar de sección**: cancela la petición anterior si el usuario cambia rápido, y así una respuesta vieja
  nunca pisa a la nueva.
- **Se quita `GET /api/productos/seccion/:idSeccion`**: hacía lo mismo que la ruta de género + sección y nadie la usaba.

### 4.5 Signals para el estado de la vista [Técnica]
- **Por qué:** es lo recomendado en Angular moderno. Cuando cambia el valor, la vista se repinta sola,
  sin tener que avisar a mano.

### 4.6 Sintaxis nueva `@if / @else` en las plantillas [Técnica]
- **Por qué:** es la actual en Angular (sustituye a `*ngIf`) y se lee más fácil.

### 4.7 Interfaces para los datos (`IEstado`) [Técnica]
- **Por qué:** TypeScript avisa si escribo mal un campo. Mismo estilo que `ICuenta` en PcComponentes.

### 4.8 Borrar `app.spec.ts` (el test de ejemplo) [Técnica]
- **Por qué:** comprobaba el texto de la página de ejemplo de Angular, que he quitado. Habría fallado siempre.

### 4.9 Subir el límite de tamaño (`budgets`) a 1 MB [Técnica]
- **Por qué:** Bootstrap hace que la app pase un poco de los 500 KB por defecto y salía un aviso al compilar.
  1 MB es normal para una app con Bootstrap.

### 4.10 Página en español (`lang="es"`) y título GARABATOZ [Técnica]
- **Por qué:** el idioma correcto ayuda a los lectores de pantalla y al navegador (accesibilidad).

---

## 5. Diseño

### 5.1 Interfaz negra con grafitis con mucha personalidad [Paulo]
- **Por qué:** es la identidad de la marca.

### 5.2 Bootstrap solo para estructura, todo el aspecto con CSS propio [Propuesta] + [Paulo]
- **Por qué:** Bootstrap ahorra mucho en rejilla (filas/columnas responsive) y modales,
  pero su aspecto por defecto es muy "genérico". Con CSS propio queda original.
- **Bootstrap cargado desde `angular.json`** (CSS + JS) y nuestro `styles.css` después, para poder sobrescribirlo.

### 5.3 Sin música en la web [Paulo]
- **Por qué:** según el profe de Interfaces, la música automática empeora la experiencia de usuario
  y no queda estético.

### 5.4 El diseño va al final (fase 8) [Propuesta]
- **Por qué:** ver 1.5. Mientras tanto, solo fondo negro y diseño básico.

### 5.5 Título en grafiti con la fuente Sedgwick Ave Display [Paulo] + [Técnica]
- **Elegido por Paulo:** fuente *Sedgwick Ave Display*, relleno blanco, borde negro, sombra 3D y letras giradas.
- **Fuente instalada con npm (`@fontsource`) en vez de cargarla desde Google Fonts** [Técnica]: va dentro del proyecto,
  funciona sin internet y el navegador no hace peticiones a webs externas (en la línea de la regla del profe).
- **Sombra 3D gris oscuro y no negra** [Técnica]: el fondo es negro, una sombra negra no se vería
  y el borde negro tampoco. Sobre el gris se distinguen los dos.
- **Letras en dos capas (`.letra` blanca + `::before` negra) en vez de un solo borde** [Técnica]: el borde negro sobre la letra blanca
  se comía el relleno en algunos navegadores y las letras salían finas. Con dos capas de un solo color cada una
  se ve igual en todos y se pueden engordar.
- **La imagen de referencia (abecedario de @Appi.Art) solo como inspiración** [Propuesta]: es obra de otro artista, no se copian sus letras.

### 5.6 Grafitis originales, no copiados [Propuesta]
- **Por qué:** usar arte de otros puede dar problemas de derechos. Haremos SVG propios o fotos mías.

---

## 6. APIs

### 6.1 Lista de APIs elegidas [Propuesta] + [Paulo]
| API | Por qué |
|---|---|
| API REST propia | Base de todo; ya cuenta como API |
| GeoAPI | Provincias y poblaciones para las direcciones de envío. Es lo que pedía el profe en el examen |
| Login con Google | Muy usado en webs reales y estaba en PcComponentes |
| Stripe (modo prueba) | Para que el carrito tenga pago, sin cobrar dinero de verdad |
| Cloudinary | Guardar las fotos de la ropa en la nube |
| Nodemailer | Email de bienvenida al registrarse |

- **Descartado:** Spotify / música (ver 5.3).

### 6.2 Las APIs las meto yo siguiendo los pasos [Paulo]
- **Por qué:** para aprender a integrarlas y poder explicarlo en la defensa.

---

## 7. Seguridad

### 7.1 El frontend NUNCA llama a APIs externas: todo pasa por Node [Propuesta]
- **Por qué:** fue el "fallo gordo" del examen (casi suspenso). Todo lo que hay en Angular se puede leer
  en el navegador con F12, así que cualquier clave secreta ahí quedaría a la vista. Node hace de puente (gateway).

### 7.2 Secretos en `.env`, que no se sube a git [Técnica]
- **Por qué:** la contraseña de Atlas (y luego las claves de Google, Stripe...) no pueden acabar en GitHub.
  El `.gitignore` excluye `.env` y `node_modules`. El `.env.example` explica qué rellenar, sin datos reales.

### 7.3 CORS solo para `http://localhost:4200` [Técnica]
- **Por qué:** Node solo acepta peticiones desde el navegador de nuestro Angular, no desde cualquier web.

### 7.4 Contraseñas cifradas con bcrypt (hecho, paso 3) y sesión con JWT (hecho, paso 4) [Propuesta]
- **bcrypt:** si alguien entra en la base de datos, no puede leer las contraseñas.
- **JWT:** el servidor no tiene que guardar sesiones; el cliente enseña su "pulsera" en cada petición.
- **`idCliente` sacado del token, no de la URL:** lo pide el profe; si fuera en la URL, cualquiera
  podría cambiar el número y tocar los datos de otro cliente.
