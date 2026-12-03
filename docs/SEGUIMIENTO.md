# SEGUIMIENTO DEL PROYECTO GARABATOZ

Diario del proyecto: qué se ha hecho y cómo funciona cada cosa, explicado paso a paso.
Se actualiza al terminar cada paso.

- Qué pasos hay y cuáles faltan: [PLAN.md](PLAN.md)
- Por qué se tomó cada decisión: [DECISIONES.md](DECISIONES.md)

---

## Índice

1. [Qué es GARABATOZ](#1-qué-es-garabatoz)
2. [Decisiones tomadas](#2-decisiones-tomadas)
3. [Reglas del profesor (NO saltarse)](#3-reglas-del-profesor-no-saltarse)
4. [Plan del proyecto](#4-plan-del-proyecto)
5. [FASE 1 – Esqueleto del proyecto (hecha)](#5-fase-1--esqueleto-del-proyecto-hecha)
6. [Cómo arrancar el proyecto](#6-cómo-arrancar-el-proyecto)
7. [Glosario rápido](#7-glosario-rápido)
8. [Cambios pequeños](#8-cambios-pequeños)

---

## 1. Qué es GARABATOZ

Portal web de mi marca de ropa **GARABATOZ**, inspirada en el estilo de los raperos y artistas de los años 2000
(ropa ancha, gorras, chándal...). La interfaz será **negra con grafitis con mucha personalidad**.

Lo que tendrá el portal:

- Registro e inicio de sesión (también con Google).
- Catálogo de productos dividido por secciones.
- Carrito de la compra.
- Zona "Mi cuenta" con direcciones de envío a domicilio (como en PcComponentes).
- Pago de prueba.
- Varias APIs externas, siempre pasando por nuestro servidor Node.

**Tecnologías:**

| Parte | Tecnología | Para qué |
|---|---|---|
| Frontend | Angular 22 | Lo que ve el usuario en el navegador |
| Estructura visual | Bootstrap 5 | Solo rejilla (filas/columnas) y modales |
| Diseño | CSS propio | Todo el aspecto: colores, grafitis, fuentes |
| Backend | Node.js + Express 5 | Servidor: API REST y puente con APIs externas |
| Base de datos | MongoDB Atlas (driver nativo) | Guardar clientes, productos, pedidos... |

---

## 2. Decisiones tomadas

- **MongoDB Atlas** (en la nube, gratis) en vez de Mongo local → funciona desde cualquier PC sin instalar nada.
- **Driver nativo de MongoDB** con una clase `DbService`, **no Mongoose** → es como lo hace el profe
  (`dbService.updateOne('clientes', ...)`), así le resulta familiar al corregir.
- **Bootstrap solo para estructura**, todo el aspecto con **CSS propio** → queda más original para el estilo grafiti.
- **Sin música** en la web → según el profe de Interfaces empeora la experiencia de usuario.
- **Sin cadenas** en el catálogo. Sí ropa ancha, gorras y chándal.
- Estructura de carpetas copiada del proyecto de **PcComponentes** (`_shared_`, `zonaCliente`, `zonaTienda`).
- Las APIs externas las meto **yo mismo** siguiendo los pasos que me den.

**APIs del proyecto:**

1. API REST propia en Node (productos, clientes, pedidos).
2. GeoAPI → provincias y poblaciones para las direcciones de envío.
3. Login con Google.
4. Stripe en modo prueba → pagar el carrito.
5. Cloudinary → guardar las fotos de la ropa.
6. Nodemailer → email de bienvenida al registrarse.

---

## 3. Reglas del profesor (NO saltarse)

Sacadas de la corrección de mi examen de la 1ª evaluación:

1. **MVC en los dos lados** (Angular y Node).
2. **El frontend NUNCA llama a una API externa.** Fue el "fallo gordo" del examen (casi suspenso).
   Todo pasa por Node, que hace de puente (gateway). Las claves secretas solo viven en el `.env` de Node.

   ```
   vista  <---->  controlador  <---->  servicio (HttpClient)  ======>  Node  <---->  API externa
   ```

3. **El controlador no hace peticiones HTTP.** Para eso está el servicio (en Angular, `ClienteService` etc.).
4. **`verificarAccessToken()` es un método estático de `AuthController`** que devuelve un middleware
   `(req, res, next)` y se pone delante de cada endpoint protegido.
5. **El `idCliente` NO va en la URL**: se saca del token JWT y se guarda en `req.idCliente`.
6. **Consultas a Mongo simples**: usar operadores como `$[]` en vez de recorrer arrays índice a índice.
7. Si se borra la dirección **predeterminada**, otra tiene que pasar a ser la predeterminada.

---

## 4. Plan del proyecto

Todos los pasos del proyecto y su estado (hecho / pendiente) están en **[PLAN.md](PLAN.md)**.
Este archivo solo explica lo que ya se ha hecho.

---

## 5. FASE 1 – Esqueleto del proyecto (hecha)

**Objetivo:** tener el frontend y el backend creados, conectados entre sí y con la base de datos,
y comprobarlo con una página que diga "todo funciona".

### 5.1 Estructura de carpetas creada

```
proyecto-GARABATOZ/
├── README.md                      instrucciones cortas para arrancar
├── SEGUIMIENTO.md                 este archivo (desde el 30/11/2026 está en docs/)
│
├── backend/                       ── NODE + EXPRESS ──
│   ├── server.js                  punto de entrada: arranca todo
│   ├── package.json               dependencias del backend
│   ├── .env.example               plantilla de variables secretas
│   ├── .env                       variables secretas reales (lo creé yo a mano, NO se sube a git)
│   ├── .gitignore                 dice a git qué NO subir (node_modules y .env)
│   └── src/
│       ├── config/config.js       lee el .env
│       ├── services/DbService.js  único sitio que habla con MongoDB
│       ├── controllers/EstadoController.js
│       ├── routes/estadoRoutes.js
│       └── models/                (vacía, se usa en la fase 2)
│
└── frontend/                      ── ANGULAR ──
    ├── package.json               dependencias del frontend (incluye Bootstrap)
    ├── angular.json               configuración de Angular (aquí se carga Bootstrap)
    ├── proxy.conf.json            redirige /api → http://localhost:3000
    └── src/
        ├── index.html             página base (título GARABATOZ, idioma español)
        ├── main.ts                arranca Angular
        ├── styles.css             estilos globales (fondo negro)
        ├── app/
        │   ├── app.ts / app.html  componente raíz: solo tiene <router-outlet />
        │   ├── app.config.ts      configuración global (router + HttpClient)
        │   └── app.routes.ts      qué vista se ve en cada URL
        └── modulos/
            ├── _shared_/
            │   ├── models/IEstado.ts
            │   └── services/EstadoService.ts
            └── zonaTienda/
                └── inicio/
                    ├── controllers/InicioController.ts
                    └── views/inicio/  (inicio.ts, inicio.html, inicio.css)
```

### 5.2 BACKEND explicado archivo por archivo

#### `package.json`
Lista de "piezas" que necesita el backend. Al hacer `npm install` se descargan en `node_modules/`.

| Paquete | Para qué sirve |
|---|---|
| `express` | Crea el servidor y las rutas (`GET /api/estado`...) |
| `mongodb` | Driver oficial para hablar con MongoDB |
| `dotenv` | Lee el archivo `.env` y mete sus valores en `process.env` |
| `cors` | Permite que Angular (puerto 4200) pueda llamar a Node (puerto 3000) |
| `nodemon` (desarrollo) | Reinicia el servidor solo cada vez que guardas un archivo |

También tiene `"type": "module"` → nos deja usar `import ... from` en vez de `require(...)`.

Scripts:
- `npm start` → arranca normal.
- `npm run dev` → arranca con nodemon (el que usamos mientras programamos).

#### `.env` y `.env.example`
El `.env` guarda los **secretos** (contraseña de la base de datos, y más adelante claves de Google, Stripe...).

```
PORT=3000                         puerto donde escucha Node
FRONTEND_URL=http://localhost:4200  única web a la que dejamos llamar a Node
MONGODB_URI=mongodb+srv://...     dirección + usuario + contraseña de Atlas
MONGODB_DB=garabatoz              nombre de la base de datos
```

- `.env` → el real, con mi contraseña. **Nunca se sube a GitHub** (está en `.gitignore`).
- `.env.example` → la plantilla sin datos reales, para que otra persona sepa qué tiene que rellenar.

> **Analogía:** el `.env` es la caja fuerte. Solo Node tiene la llave. Angular jamás la ve,
> porque todo lo que está en Angular lo puede leer cualquiera abriendo el navegador (F12).

#### `src/config/config.js`
Lee el `.env` (con `import 'dotenv/config'`) y lo guarda todo en un único objeto `config`.
Así en el resto del código escribo `config.mongo.uri` en vez de `process.env.MONGODB_URI` por todas partes.
Si falta `MONGODB_URI`, lanza un error nada más arrancar para que me entere enseguida.

#### `src/services/DbService.js`
La clase que **habla con MongoDB**. Es la única que lo hace; los controladores siempre pasan por ella.

- `constructor(uri, nombreDb)` → prepara el cliente de Mongo con la dirección de Atlas.
- `conectar()` → abre la conexión y elige la base de datos `garabatoz`.
- `ping()` → pregunta a Mongo "¿estás vivo?". Lo usa el endpoint de estado.
- `toObjectId(id)` → convierte un texto en `ObjectId` (el tipo de id que usa Mongo).
- `find`, `findOne`, `insertOne`, `updateOne`, `deleteOne` → operaciones CRUD genéricas.
  Se les pasa el nombre de la colección: `dbService.findOne('clientes', { 'cuenta.email': email })`.

Las variables con `#` delante (`#cliente`, `#db`) son **privadas**: solo se pueden usar dentro de la clase.

#### `src/controllers/EstadoController.js`
Controlador de prueba. Tiene el método `comprobarEstado()`, que **devuelve una función** `(req, res)`.
Ese es el patrón que pide el profe: así en las rutas se escribe `controller.metodo()` y se pueden
poner middlewares delante.

Lo que hace: llama a `dbService.ping()`.
- Si Mongo responde → `200` con `{ ok: true, mensaje: 'Servidor GARABATOZ y MongoDB Atlas funcionando' }`.
- Si falla → `500` con `{ ok: false, ... }`.

Recibe el `dbService` por el constructor (**inyección de dependencias**): el controlador no crea
la conexión, se la "entregan" desde `server.js`. Así solo hay una conexión para todo el servidor.

#### `src/routes/estadoRoutes.js`
Solo dice **qué URL va a qué método del controlador**, sin lógica:

```js
router.get('/', estadoController.comprobarEstado());   // GET /api/estado
```

#### `server.js`
El punto de entrada. En orden:

1. Crea la app de Express.
2. **Middlewares globales** (se ejecutan en todas las peticiones):
   - `cors({ origin: config.urlFrontend })` → solo acepta peticiones de nuestro Angular.
   - `express.json()` → convierte el body JSON de las peticiones en un objeto (`req.body`).
3. Crea el `DbService` y los controladores, pasándoles el `dbService`.
4. Monta las rutas: `app.use('/api/estado', estadoRoutes(estadoController))`.
5. **Primero conecta con Mongo y después arranca el servidor.** Si Mongo falla, para el proceso
   con un mensaje claro (no tiene sentido un servidor sin base de datos).

#### Recorrido de una petición en Node

```
GET /api/estado
   │
   ▼
server.js  (cors, express.json)
   │
   ▼
estadoRoutes.js        "esta URL va a comprobarEstado()"
   │
   ▼
EstadoController.js    lógica: ¿mongo responde?
   │
   ▼
DbService.js  ======>  MongoDB Atlas
```

### 5.3 FRONTEND explicado archivo por archivo

#### Cómo se creó
Con la herramienta oficial de Angular: `ng new frontend --style=css --routing --ssr=false`.
Después le añadí Bootstrap y quité lo que no hacía falta (la página de ejemplo de Angular
y su test, que fallaría al cambiar la página).

#### `package.json`
- Se añadió `bootstrap` a las dependencias.
- El script `start` ahora es `ng serve --proxy-config proxy.conf.json` → arranca Angular usando el proxy.

#### `angular.json`
- En `styles` se cargan el CSS de Bootstrap y luego `src/styles.css` (el nuestro va después para poder sobrescribir).
- En `scripts` se carga el JS de Bootstrap (necesario para modales, desplegables...).
- Subí el límite de tamaño (`budgets`) de 500 KB a 1 MB porque Bootstrap lo pasaba un poco y daba un aviso al compilar.

#### `proxy.conf.json`
Cuando Angular pide algo a `/api/...`, el proxy lo reenvía a `http://localhost:3000/api/...` (nuestro Node).

> **Analogía:** es como un buzón en la puerta. Angular deja la carta en "/api" y el proxy
> se la lleva al Node. Así en el código nunca escribo `http://localhost:3000`, y si un día
> subo el servidor a internet solo cambio el proxy, no todo el código.

#### `src/app/app.config.ts`
Configuración global de Angular:
- `provideRouter(routes)` → activa la navegación entre páginas.
- `provideHttpClient()` → activa `HttpClient`, sin esto los servicios no pueden hacer peticiones.

#### `src/app/app.routes.ts`
Qué vista se pinta en cada URL:
- `''` (la raíz, `http://localhost:4200/`) → vista `Inicio`.
- `'**'` (cualquier otra URL) → redirige a la raíz.

#### `src/app/app.ts` y `app.html`
El componente raíz. Solo tiene `<router-outlet />`: el "hueco" donde Angular mete la vista que toque según la URL.

#### MVC en Angular: la página de inicio

```
inicio.html / inicio.ts   <---->  InicioController.ts  <---->  EstadoService.ts  ======>  Node /api/estado
      (VISTA)                         (CONTROLADOR)                (SERVICIO)
```

> **Analogía del restaurante:**
> - **Vista** = la mesa. Solo enseña lo que le traen.
> - **Controlador** = el camarero. Sabe qué hay que enseñar y decide qué pedir, pero no cocina.
> - **Servicio** = el único que entra en la cocina (Node).

**`_shared_/models/IEstado.ts`** → una `interface` que describe qué devuelve Node:
`{ ok: boolean, mongo: string, mensaje: string }`. Sirve para que TypeScript avise si me equivoco con un nombre.

**`_shared_/services/EstadoService.ts`** → el SERVICIO.
- `@Injectable({ providedIn: 'root' })` → una sola instancia para toda la app.
- `inject(HttpClient)` → pide a Angular el objeto que hace peticiones HTTP.
- `comprobarEstado()` → hace `GET /api/estado` y devuelve un `Observable`
  (una "promesa de respuesta": todavía no hay datos, llegarán cuando Node conteste).

**`zonaTienda/inicio/controllers/InicioController.ts`** → el CONTROLADOR.
- Tiene 3 **signals**: `cargando`, `conectado` y `mensaje`.
  Un signal es una variable "con alarma": cuando cambia su valor, la vista se repinta sola.
- `comprobarServidor()` → pone `cargando` a true, pide el estado al servicio y se **suscribe** (`subscribe`):
  - `next` (todo bien) → guarda `conectado` y `mensaje`, y quita el `cargando`.
  - `error` (Node apagado o caído) → guarda el mensaje "No hay conexion con el servidor de nodejs".

**`zonaTienda/inicio/views/inicio/inicio.ts`** → la VISTA (parte lógica).
- `providers: [InicioController]` → cada vez que se abre esta vista se crea su propio controlador.
- `ngOnInit()` → se ejecuta al abrirse la vista y llama a `ctrl.comprobarServidor()`.

**`inicio.html`** → la VISTA (lo que se ve). Usa la sintaxis nueva de Angular:

```html
@if (ctrl.cargando()) {        spinner girando
} @else if (ctrl.conectado()) { mensaje verde
} @else {                       mensaje rojo
}
```

Los signals se leen con paréntesis: `ctrl.mensaje()`.

#### Recorrido completo al abrir http://localhost:4200

1. Angular mira `app.routes.ts` → la raíz es la vista `Inicio`.
2. Se crea `Inicio` y su `InicioController`. `ngOnInit` llama a `comprobarServidor()`.
3. El controlador pide al `EstadoService` → `GET /api/estado`.
4. El proxy lo manda a Node (puerto 3000).
5. Node: ruta → `EstadoController` → `DbService.ping()` → Atlas responde.
6. Node devuelve `{ ok: true, ... }`.
7. El controlador actualiza los signals → la vista se repinta → **mensaje verde**.

### 5.4 Configuración de MongoDB Atlas (hecha a mano)

1. Cuenta en https://www.mongodb.com/cloud/atlas/register
2. Cluster **Free (M0)**, nombre `GARABATOZ`, proveedor AWS, región París.
   Desmarcado "Preload sample dataset" (no queremos datos de ejemplo ocupando espacio).
3. "Automate security setup" marcado → crea el usuario y da acceso desde mi IP.
4. Usuario de base de datos: `gomezpaulo179_db_user` (contraseña guardada solo en el `.env`).
5. Connect → Controladores (Drivers) → Node.js → copiar la cadena `mongodb+srv://...` al `.env`,
   cambiando `<db_password>` por la contraseña.

> **Aviso:** en la contraseña de la base de datos mejor solo letras y números:
> símbolos como `@ # / :` rompen la cadena de conexión.

### 5.5 Resultado de la fase 1
- Backend conectado a Atlas (`conectado a MongoDB Atlas, base de datos: garabatoz`).
- Frontend en http://localhost:4200 mostrando el mensaje verde.

---

## 6. Cómo arrancar el proyecto

Hacen falta **dos terminales** abiertas a la vez:

```
# terminal 1
cd backend
npm install        (solo la primera vez o si cambian las dependencias)
npm run dev

# terminal 2
cd frontend
npm install        (solo la primera vez o si cambian las dependencias)
npm start
```

Abrir http://localhost:4200

---

## 7. Glosario rápido

| Palabra | Qué es |
|---|---|
| **API REST** | Conjunto de URLs de un servidor que devuelven datos (normalmente JSON) |
| **Endpoint** | Cada una de esas URLs, p. ej. `GET /api/estado` |
| **Middleware** | Función que se ejecuta *antes* de llegar al controlador (p. ej. comprobar el token) |
| **Gateway** | Node haciendo de intermediario entre Angular y las APIs externas |
| **JWT** | "Pulsera de festival": token que te dan al hacer login y que enseñas en cada petición protegida |
| **Observable** | Respuesta que llegará en el futuro; hay que suscribirse (`subscribe`) para recibirla |
| **Signal** | Variable de Angular que repinta la vista sola cuando cambia |
| **Proxy** | Redirige las peticiones de `/api` de Angular a Node |
| **CORS** | Regla de seguridad del navegador: Node tiene que decir qué webs le pueden llamar |
| **`.env`** | Archivo con secretos, solo en el servidor, nunca en git |
| **Inyección de dependencias** | Darle a una clase lo que necesita desde fuera en vez de que lo cree ella |

---

## 8. Cambios pequeños

A partir de aquí vamos paso a paso, con cambios pequeños, para entender cada parte.

### 8.1 Título GARABATOZ en estilo grafiti (25/11/2026)

**Qué:** el título de la página de inicio pasa de texto normal a letras de grafiti:
relleno blanco, borde negro, sombra 3D gris y cada letra un poco girada y a distinta altura.

**Archivos tocados:**

| Archivo | Cambio |
|---|---|
| `frontend/package.json` | Nueva dependencia `@fontsource/sedgwick-ave-display` (la fuente) |
| `frontend/angular.json` | Se carga el CSS de la fuente en `styles` (entre Bootstrap y nuestro `styles.css`) |
| `inicio.ts` | Array `letrasTitulo`: cada letra con su `giro` (grados) y `subida` (em) |
| `inicio.html` | El `<h1>` pinta cada letra en su propio `<span>` con un `@for` |
| `inicio.css` | Estilos `.titulo-grafiti` y `.letra` |

**Cómo funciona:**

1. **La fuente.** Es *Sedgwick Ave Display*, gratuita (Google Fonts). En vez de pedirla a Google cada vez
   que se abre la web, está instalada como paquete npm (`@fontsource`) → viene dentro del proyecto,
   funciona sin internet y el navegador no hace peticiones a webs externas.

2. **Una letra = un `<span>`.** Para girar cada letra por separado tienen que ser elementos distintos.
   En `inicio.ts` hay una lista:
   ```ts
   { letra: 'G', giro: -8, subida: 0.05 }
   ```
   y en el HTML un `@for` recorre la lista y crea un `<span>` por letra. A cada uno le pasa dos
   **variables CSS** con su giro y su subida:
   ```html
   [style.--giro.deg]="l.giro"      →  style="--giro: -8deg"
   [style.--subida.em]="l.subida"   →  style="--subida: 0.05em"
   ```
   El CSS las usa en `transform: rotate(var(--giro)) translateY(var(--subida))`.

   > **Analogía:** es como un rótulo hecho con letras sueltas pegadas a mano en una pared:
   > cada una queda un poco torcida y a su altura, y eso le da el toque callejero.

   Está en la **vista** y no en el controlador porque es algo puramente visual, no lógica de la página.

3. **Relleno blanco + borde negro.**
   - `color: #fff` → relleno blanco.
   - `-webkit-text-stroke: 0.07em #000` → borde negro alrededor de cada letra.
   - `paint-order: stroke fill` → pinta primero el borde y luego el relleno encima.
     Sin esto, el borde se "come" la mitad del blanco y las letras quedan finas.

4. **Sombra 3D.** `text-shadow` con 8 sombras gris oscuro, cada una 1px más abajo y a la derecha.
   Apiladas parecen un bloque. Es gris y no negra porque el fondo de la web es negro:
   una sombra negra no se vería, y sobre el gris sí se distingue el borde negro.

5. **Tamaño adaptable.** `font-size: clamp(3.5rem, 13vw, 9rem)` → crece con el ancho de la pantalla,
   pero nunca baja de 3.5rem (móvil) ni pasa de 9rem (pantallas grandes).

6. **Accesibilidad.** El `<h1>` lleva `aria-label="GARABATOZ"` y los `<span>` `aria-hidden="true"`:
   un lector de pantalla lee la palabra entera en vez de "G, A, R, A...".

**Después de este cambio** hay que hacer `npm install` en `frontend` (hay un paquete nuevo).

### 8.2 Letras del título más gordas (25/11/2026)

**Qué:** las letras del título se veían finas. Ahora son más gruesas y el contorno negro se ve mejor.

**Archivos tocados:** `inicio.html` (atributo `data-letra` en cada `<span>`) e `inicio.css`.

**Por qué se veían finas:** el borde negro (`-webkit-text-stroke`) se pinta a caballo del contorno de la letra:
mitad hacia fuera y mitad hacia DENTRO, comiéndose el blanco. `paint-order: stroke fill` debería evitarlo,
pero no todos los navegadores lo respetan en texto HTML, y en el mío las letras salían finas.

**Solución: pintar cada letra en dos capas**, como un grafiti de verdad (primero el contorno, luego el relleno):

```
capa de delante  (.letra)          → letra blanca + borde BLANCO de 0.03em  → la engorda
capa de atrás    (.letra::before)  → la misma letra en negro + borde NEGRO de 0.1em
                                      + la sombra 3D gris
```

- Cada capa es de **un solo color** (blanco sobre blanco, negro sobre negro), así que da igual que el borde
  se pinte por dentro o por fuera: no se come nada. Funciona igual en todos los navegadores.
- Como el borde negro de atrás (0.1em) es más gordo que el blanco de delante (0.03em), asoma alrededor → contorno.
- **`::before`** es un "pseudo-elemento": una caja extra que CSS crea dentro del `<span>` sin tocar el HTML.
  Con `content: attr(data-letra)` escribe dentro la misma letra, que lee del atributo `data-letra`
  que le pone el HTML (`[attr.data-letra]="l.letra"`).
- `z-index: -1` la manda detrás de la letra blanca.
- Se subió un poco el `letter-spacing` (0.06em) para que las letras gordas no se toquen.

> **Analogía:** es como recortar cada letra dos veces, una en cartulina negra un poco más grande
> y otra en blanca, y pegar la blanca encima. El borde negro que sobra es el contorno.

**Ajuste fino:** para hacerlas más o menos gordas basta con cambiar los dos números de `-webkit-text-stroke`
en `inicio.css` (el blanco de `.letra` y el negro de `.letra::before`). El negro tiene que ser siempre mayor que el blanco.

### 8.3 FASE 2 · Paso 1 – Modelo del cliente (25/11/2026)

La fase 2 (registro e inicio de sesión) se hace en pasos pequeños. La lista completa está en [PLAN.md](PLAN.md).

**Qué:** archivo nuevo `backend/src/models/Cliente.js`. Todavía no se usa en ningún sitio: es la "plantilla" que usará el registro en el paso 2.

**Por qué hace falta:** con el driver nativo, MongoDB no obliga a ninguna estructura: podrías guardar un cliente
con `nombre` y otro con `name`, y nadie te avisaría. Si todos se crean con `Cliente.crear(...)`, todos tienen los mismos campos.

> **Analogía:** es la ficha de socio de un gimnasio. Antes de apuntar a nadie decides qué casillas tiene la ficha,
> y luego todas las fichas se rellenan con el mismo formato.

**Forma de un cliente** (igual que `Cliente` + `Cuenta` en PcComponentes):

```
cliente
├── nombre, apellidos
├── cuenta
│   ├── email            en minúsculas
│   ├── password         CIFRADA (se hará en el paso 3)
│   ├── telefono
│   ├── activada         true
│   ├── fechaCreacion    milisegundos (Date.now())
│   ├── imagenAvatar     '' de momento
│   └── aceptaNovedades  casilla de descuentos
├── direcciones []       fase de envíos
├── pedidos []           fase de pedidos
└── favoritos []
```

**Línea a línea, lo importante:**

- `export default class Cliente` → una clase que se puede importar desde otros archivos.
- `static crear(...)` → **static** = se llama sobre la clase, sin hacer `new`: `Cliente.crear({...})`.
  No hace falta un objeto "cliente" para fabricar otro, igual que no hace falta una ficha para imprimir fichas en blanco.
- `crear({ nombre, apellidos, ... })` → **desestructuración**: recibe UN objeto y saca sus propiedades en variables.
  Así se llama con los datos del formulario tal cual: `Cliente.crear(req.body)`.
- `telefono = ''`, `aceptaNovedades = false` → **valores por defecto** si no vienen (son opcionales).
- `.trim()` → quita espacios al principio y al final (`" Paulo "` → `"Paulo"`).
- `.toLowerCase()` en el email → `Paulo@Gmail.com` y `paulo@gmail.com` cuentan como el mismo email
  Así, cuando en el paso 2 comprobemos si el email ya existe, la comprobación funciona aunque cambien las mayúsculas
  (el `.toLowerCase()` solo no impide duplicados: lo que los impide es esa comprobación).
- `fechaCreacion: Date.now()` → número de milisegundos desde 1970. Como en PcComponentes: un número se guarda
  y se compara sin líos de zonas horarias ni conversiones de objetos `Date`.
- Arrays vacíos `[]` → así existen desde el principio y en las siguientes fases solo hay que añadir cosas.

**Prueba hecha:**
```
Cliente.crear({ nombre: ' Paulo ', apellidos: 'Gomez', email: 'Paulo@Gmail.com ', password: 'xxx', aceptaNovedades: true })
→ { nombre: 'Paulo', apellidos: 'Gomez', cuenta: { email: 'paulo@gmail.com', ..., aceptaNovedades: true }, direcciones: [], ... }
```

### 8.4 FASE 2 · Paso 2 – Endpoint de registro (25/11/2026)

**Qué:** `POST /api/auth/registro` recibe los datos del formulario y guarda el cliente en la colección `clientes` de Atlas.

**Archivos:**

| Archivo | Cambio |
|---|---|
| `backend/src/controllers/AuthController.js` | NUEVO. Método `registro()` y `_validarRegistro()` |
| `backend/src/routes/authRoutes.js` | NUEVO. `router.post('/registro', ...)` |
| `backend/server.js` | 3 líneas: importar, crear `authController`, montar `/api/auth` |

**Recorrido de una petición:**
```
POST /api/auth/registro  { nombre, apellidos, email, password, telefono, aceptaPrivacidad, aceptaNovedades }
   │
server.js → express.json() convierte el body en req.body
   │
authRoutes.js → "/registro" va a authController.registro()
   │
AuthController.registro():
   1. VALIDAR       ¿faltan campos? ¿email raro? ¿password < 8? ¿no acepta privacidad?  → 400
   2. CONSTRUIR     Cliente.crear(...)  (email en minúsculas)
   3. COMPROBAR     dbService.findOne('clientes', { 'cuenta.email': ... })  ¿ya existe? → 409
   4. GUARDAR       dbService.insertOne('clientes', cliente)
   5. RESPONDER     201 { ok, mensaje, idCliente }   (nunca se devuelve la password)
```

**Códigos de respuesta HTTP** (el número le dice al frontend qué ha pasado sin leer el texto):

| Código | Significa | Cuándo |
|---|---|---|
| 201 Created | Creado | La cuenta se ha guardado |
| 400 Bad Request | Datos mal enviados | Falta algo, email raro, password corta, no acepta privacidad |
| 409 Conflict | Choca con algo que ya existe | El email ya está registrado |
| 500 Internal Server Error | Fallo del servidor | Mongo caído, error de código... |

**Lo importante:**

- **Validar en el servidor aunque el formulario también valide.** Cualquiera puede saltarse el formulario
  y mandar la petición a mano (como hacemos con Thunder Client). El servidor es la última puerta.
  > **Analogía:** el formulario es el cartel de "prohibido entrar con comida"; el servidor es el segurata de la puerta.
- **La validación va en un método aparte** `_validarRegistro()` que devuelve el texto del error o `null`.
  El `_` delante es un convenio para decir "esto es de uso interno de la clase".
- `nombre?.trim()` → el `?.` (encadenamiento opcional) evita que pete si `nombre` no viene: da `undefined` en vez de error.
- **Expresión regular del email** `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` → "algo sin espacios ni @, una @, algo, un punto, algo".
  Es una comprobación básica: no garantiza que el correo exista, solo que tiene forma de correo.
- `aceptaPrivacidad !== true` → tiene que ser exactamente `true`. Se valida pero **no se guarda**:
  si no la acepta, no hay cuenta.
- `req.body ?? {}` → si llega una petición sin datos, `req.body` es `undefined`; con `?? {}` se usa un objeto vacío
  y la validación responde 400 en vez de romperse con un 500.
- **El duplicado se comprueba con el email ya normalizado** (`cliente.cuenta.email`, en minúsculas),
  por eso primero se construye el cliente y luego se busca.

**Aviso: en este paso la contraseña se guardaba tal cual** (sin cifrar). Se arregló en el paso 3 con bcrypt (ver 8.6).
Por eso para probar se usa una contraseña inventada, y el cliente de prueba se borra después.

**Pruebas hechas** (con una base de datos falsa en memoria):

| Prueba | Resultado |
|---|---|
| Datos correctos, email `Paulo@Gmail.com` | 201, guardado como `paulo@gmail.com` |
| Mismo email en minúsculas | 409 Ya existe una cuenta con ese email |
| Password `123` | 400 La contraseña debe tener al menos 8 caracteres |
| `aceptaPrivacidad: false` | 400 Debes aceptar la politica de privacidad |
| Email `nomail` | 400 El email no tiene un formato valido |

**Cómo probarlo con Thunder Client** (extensión de VS Code):
1. New Request → método **POST** → URL `http://localhost:3000/api/auth/registro`
2. Pestaña **Body → JSON**:
   ```json
   {
     "nombre": "Prueba",
     "apellidos": "Garabatoz",
     "email": "prueba@garabatoz.com",
     "password": "contrasena123",
     "telefono": "600000000",
     "aceptaPrivacidad": true,
     "aceptaNovedades": false
   }
   ```
3. **Send** → debe responder `201`. Si lo mandas otra vez → `409`.
4. En Atlas: **Browse Collections → garabatoz → clientes** → ahí está el documento.

### 8.5 Quitar emojis del código y de la documentación (25/11/2026)

**Qué:** se quitan los emojis del código y de `SEGUIMIENTO.md` y `DECISIONES.md`. A partir de ahora no se usan en ningún archivo del proyecto.

En la documentación se cambian por texto: en `DECISIONES.md` las marcas de quién tomó cada decisión pasan a ser **[Paulo]**, **[Propuesta]** y **[Técnica]**; en `SEGUIMIENTO.md` las analogías se marcan con **Analogía:**, los avisos con **Aviso:** y el estado de las fases con texto (Hecha, En curso, Pendiente).

| Archivo | Antes | Ahora |
|---|---|---|
| `backend/server.js` | emoji de cohete y de cruz delante de los mensajes | sin emoji |
| `backend/src/services/DbService.js` | emoji de check delante del mensaje | sin emoji |
| `frontend/.../inicio.html` | emojis de check y cruz delante del mensaje de estado | sin emoji (el color verde/rojo de la alerta ya lo indica) |

### 8.6 FASE 2 · Paso 3 – Cifrar la contraseña con bcrypt (25/11/2026)

**Qué:** al registrarse, la contraseña se guarda en Mongo **cifrada** (como un *hash*), nunca la real.

**Archivos:**

| Archivo | Cambio |
|---|---|
| `backend/package.json` | Nueva dependencia `bcryptjs` |
| `backend/src/controllers/AuthController.js` | `import bcrypt from 'bcryptjs'` y una línea nueva en `registro()` |

**Después de este cambio** hay que hacer `npm install` en `backend` (hay un paquete nuevo).

**El código nuevo:**
```js
const passwordCifrada = await bcrypt.hash(password, 10);
const cliente = Cliente.crear({ ..., password: passwordCifrada, ... });
```

**Qué es un hash:** una "huella" de la contraseña.
- De la contraseña se saca siempre la misma huella... pero **de la huella no se puede sacar la contraseña**.
- En el login (paso 4) no se "descifra" nada: se calcula la huella de lo que escribe el usuario
  y se compara con la guardada usando `bcrypt.compare(passwordEscrita, hashGuardado)`.

> **Analogía:** una trituradora de papel con truco. Con el confeti no puedes recomponer el folio,
> pero si te dan otro folio puedes triturarlo y ver si sale exactamente el mismo confeti.

**Por qué importa:** si alguien entra en la base de datos (o se filtra), no ve las contraseñas.
Y como mucha gente repite contraseña, tampoco podría usarlas en otras webs.

**Cómo es un hash de bcrypt** (60 caracteres):
```
$2b$10$NhC4KuNP9A.LL1LcLeocW.04LOkU7nxjcU5H2tcdM2nrgqG0igQ.q
 │   │  └───────────┬──────────┘└──────────────┬────────────┘
 │   │       sal (22 caracteres)        la huella en sí
 │   └── coste 10
 └── versión del algoritmo
```

- **Sal (salt):** un trozo aleatorio que bcrypt mezcla con la contraseña. Por eso dos usuarios con la misma
  contraseña tienen hashes distintos, y no sirven las "tablas" de hashes ya calculados que usan los atacantes.
  La sal va guardada dentro del propio hash, por eso `compare` sabe usarla.
- **Coste 10:** cuántas vueltas da el cifrado (2^10 = 1024). Cuanto más alto, más lento para un atacante
  que pruebe millones de contraseñas. 10 es el valor habitual: unas décimas de segundo por registro.
- `await` → cifrar tarda un poco, así que `bcrypt.hash` devuelve una promesa y esperamos a que termine.

**Prueba hecha** (base de datos falsa en memoria):
- Registro con password `12345678` → guardado `$2b$10$NhC4...` (60 caracteres).
- `bcrypt.compare('12345678', hash)` → `true`; `bcrypt.compare('otra1234', hash)` → `false`.
- Los demás casos del paso 2 (409, 400...) siguen funcionando igual.

**Cómo comprobarlo tú:** borra el cliente de prueba anterior en Atlas, vuelve a registrarlo con Thunder Client
y mira el campo `cuenta.password` en Atlas: debe empezar por `$2b$10$`.

### 8.7 FASE 2 · Paso 4 – Login con token JWT (30/11/2026)

**Qué:** `POST /api/auth/login` comprueba email y contraseña y, si son correctos, devuelve un **token JWT**
y los datos del cliente (sin la contraseña).

**Archivos:**

| Archivo | Cambio |
|---|---|
| `backend/package.json` | Nueva dependencia `jsonwebtoken` |
| `backend/.env` y `.env.example` | Nueva variable `JWT_SECRET` |
| `backend/src/config/config.js` | Lee `JWT_SECRET` y la duración (`1d`); avisa si falta |
| `backend/src/models/Cliente.js` | Nuevo método `Cliente.aPublico()`: quita la password antes de mandar el cliente |
| `backend/src/controllers/AuthController.js` | Nuevo método `login()` |
| `backend/src/routes/authRoutes.js` | `router.post('/login', ...)` |

**Después de este cambio:** `npm install` en `backend` y añadir `JWT_SECRET` al `.env`.

**Qué es un JWT (JSON Web Token):**

> **Analogía:** es la pulsera de un festival. Al entrar (login) enseñas la entrada (email + contraseña) y te ponen la pulsera.
> Luego, en cada zona (cada petición protegida) solo miran la pulsera, no te vuelven a pedir la entrada.
> La pulsera lleva un sello que solo tiene la organización: si alguien se fabrica una, el sello no cuadra.

Un token tiene 3 partes separadas por puntos: `xxxxx.yyyyy.zzzzz`

| Parte | Qué lleva |
|---|---|
| Cabecera | El algoritmo de firma |
| Payload (contenido) | `{ idCliente, iat, exp }`: quién es, cuándo se creó, cuándo caduca |
| Firma | Se calcula con el payload + `JWT_SECRET`. Si alguien cambia el payload, la firma deja de cuadrar |

**Importante:** el payload **no está cifrado**, solo codificado (cualquiera puede leerlo en https://jwt.io).
Por eso dentro solo va el `idCliente`, nunca la contraseña ni datos privados. Lo que lo hace seguro es la **firma**:
no se puede modificar sin la `JWT_SECRET`.

**Recorrido del login:**
```
POST /api/auth/login  { email, password }
   1. VALIDAR      ¿faltan email o password?                          → 400
   2. BUSCAR       findOne('clientes', { 'cuenta.email': email en minúsculas })
   3. COMPROBAR    bcrypt.compare(password escrita, hash guardado)
                   ¿no existe el email o la password no coincide?     → 401 "Email o contraseña incorrectos"
   4. FIRMAR       jwt.sign({ idCliente }, JWT_SECRET, { expiresIn: '1d' })
   5. RESPONDER    200 { ok, accessToken, cliente (sin password) }
```

**Lo importante:**

- **Mismo mensaje si el email no existe o si la contraseña está mal.** Si dijéramos "ese email no existe",
  cualquiera podría averiguar qué emails están registrados probando.
- **401 Unauthorized** = no te has identificado correctamente.
- `bcrypt.compare()` → no "descifra" nada: calcula la huella de lo que escribe el usuario y la compara
  con la guardada (la trituradora con truco del paso 3).
- **`Cliente.aPublico()`** → saca la password del objeto con desestructuración:
  ```js
  const { password, ...cuentaSinPassword } = cuenta;
  ```
  `...cuentaSinPassword` = "todo lo demás". Además convierte el `_id` de Mongo en un texto `id`.
  Está en el **modelo** porque decide qué forma tiene un cliente "para enseñar": así ningún controlador
  se puede olvidar de quitar la password.
- **Caduca en 1 día** (`expiresIn: '1d'`): si roban un token, solo sirve un día. Luego hay que volver a hacer login.
- **`config.js` comprueba que existe `JWT_SECRET`** y, si falta, el servidor no arranca y dice qué falta.

**Pruebas hechas** (base de datos falsa en memoria):

| Prueba | Resultado |
|---|---|
| Login con email `PAULO@gmail.com ` (mayúsculas y espacio) y password correcta | 200 + token + cliente sin password |
| Contenido del token | `{ idCliente, iat, exp }`, `exp` = 24 h después de `iat` |
| Password incorrecta | 401 Email o contraseña incorrectos |
| Email que no existe | 401 Email o contraseña incorrectos (mismo mensaje) |
| Sin password | 400 El email y la contraseña son obligatorios |

**Cómo probarlo con Thunder Client:**
1. POST `http://localhost:3000/api/auth/login`
2. Body → JSON: `{ "email": "prueba@garabatoz.com", "password": "contrasena123" }`
3. Debe responder 200 con `accessToken`. Copia el token y pégalo en https://jwt.io para ver lo que lleva dentro.
4. Prueba con una contraseña mala → 401.

### 8.8 Ordenar la documentación en `docs/` y crear `PLAN.md` (30/11/2026)

**Qué:** la documentación se reorganiza para que cada cosa esté en un solo sitio.

```
GARABATOZ/
├── README.md            qué es, cómo arrancarlo y enlaces a docs/
└── docs/
    ├── PLAN.md          NUEVO: todos los pasos del proyecto y su estado
    ├── SEGUIMIENTO.md   este archivo: explicación de lo hecho
    └── DECISIONES.md    por qué se decidió cada cosa
```

- **`PLAN.md`** tiene todos los pasos agrupados por fases, con una casilla cada uno:
  `- [x]` hecho y `- [ ]` pendiente. GitHub las muestra como casillas marcadas.
  Los pasos hechos enlazan a su explicación en este archivo. Arriba hay un resumen del progreso.
- **De este archivo se quitan** la tabla de fases (apartado 4) y la lista de pasos de la fase 2 (apartado 8.3):
  ahora solo están en `PLAN.md`. Si la misma información está en dos sitios, tarde o temprano una se queda sin actualizar.
- **`README.md`** enlaza a los tres documentos.

**Cómo se mantiene:** en cada paso nuevo se marca su casilla en `PLAN.md` y se añade su explicación aquí.

### 8.9 FASE 2 · Paso 5 – Middleware verificarAccessToken y ruta protegida (30/11/2026)

**Qué:** las rutas privadas ya se pueden proteger. Antes de llegar al controlador, un **middleware**
comprueba el token JWT y, si es válido, deja el `idCliente` en `req.idCliente`.
Para probarlo hay una ruta protegida: `GET /api/cliente/perfil`.

**Archivos:**

| Archivo | Cambio |
|---|---|
| `backend/src/controllers/AuthController.js` | Nuevo método **estático** `verificarAccessToken()` |
| `backend/src/controllers/ClienteController.js` | NUEVO. Método `obtenerPerfil()` |
| `backend/src/routes/clienteRoutes.js` | NUEVO. `router.get('/perfil', AuthController.verificarAccessToken(), clienteController.obtenerPerfil())` |
| `backend/server.js` | 4 líneas: importar, crear `clienteController`, montar `/api/cliente` |

**Qué es un middleware:** una función que se ejecuta **entre** la llegada de la petición y el controlador.
Recibe `(req, res, next)`: si todo está bien llama a `next()` y la petición sigue; si no, responde él y la corta.

> **Analogía:** es el portero de la zona VIP del festival. Mira tu pulsera: si es buena te deja pasar (`next()`)
> y le dice al camarero quién eres (`req.idCliente`); si no la llevas o es falsa, no pasas (`401`).

**Recorrido de una petición protegida:**
```
GET /api/cliente/perfil
Cabecera:  Authorization: Bearer eyJhbGciOi...
   │
clienteRoutes.js → primero AuthController.verificarAccessToken()
   │   1. ¿la cabecera empieza por "Bearer "?            no → 401
   │   2. quita "Bearer " y se queda con el token
   │   3. jwt.verify(token, JWT_SECRET)                  tocado / firma falsa / caducado → 401
   │   4. req.idCliente = payload.idCliente
   │   5. next()
   ▼
ClienteController.obtenerPerfil()
   │   busca el cliente por _id = req.idCliente           no existe → 404
   ▼
200 { ok, cliente }   (sin la password, con Cliente.aPublico)
```

**Lo importante:**

- **Es estático, como pide el profe** en la corrección del examen: `static verificarAccessToken()`.
  No necesita nada de la instancia (ni `dbService`), así que se usa directamente desde la clase en cualquier
  archivo de rutas: `AuthController.verificarAccessToken()`. Se escribe una vez y vale para todas las rutas privadas
  (perfil, direcciones, pedidos...).
- **Devuelve una función** `(req, res, next)`, igual que los métodos de los controladores. Por eso en la ruta va con paréntesis.
- **`Bearer`** es la palabra estándar para mandar tokens en la cabecera `Authorization`: "el portador de este token".
- **`jwt.verify()`** hace dos comprobaciones: que la firma cuadra con nuestro `JWT_SECRET` (nadie lo ha tocado ni fabricado)
  y que no ha caducado. Si algo falla, **lanza un error** y saltamos al `catch`.
- **El `idCliente` sale del token, nunca de la URL.** El profe lo marcó en el examen: si fuera en la URL
  (`/clientes/123/perfil`) cualquiera podría cambiar el número y ver los datos de otro. El token no se puede modificar sin la clave.
- **Mensajes distintos según el error**: sin token, token no válido o sesión caducada (este último para que el
  frontend pueda decir "vuelve a iniciar sesión").
- `DbService.toObjectId(req.idCliente)` → en Mongo el `_id` no es un texto, es un `ObjectId`; hay que convertirlo para buscar.

**Pruebas hechas** (base de datos falsa en memoria):

| Prueba | Resultado |
|---|---|
| Con el token del login | 200 + datos del cliente sin password |
| Sin cabecera `Authorization` | 401 no se ha enviado el accessToken del login |
| Token con los últimos caracteres cambiados | 401 token no valido |
| Token caducado | 401 La sesion ha caducado, vuelve a iniciar sesion |
| Token firmado con otra clave (falsificado) | 401 token no valido |

**Cómo probarlo con Thunder Client:**
1. Haz login (`POST /api/auth/login`) y copia el `accessToken` de la respuesta.
2. Nueva petición: **GET** `http://localhost:3000/api/cliente/perfil`.
3. Pestaña **Auth → Bearer** y pega el token (Thunder Client añade él solo la cabecera `Authorization: Bearer ...`).
4. **Send** → 200 con tus datos. Prueba a quitar el token o cambiarle una letra → 401.

### 8.10 FASE 2 · Paso 6 – Modelos del cliente y ClienteService en Angular (03/12/2026)

**Qué:** primer paso del login en Angular. Todavía no se ve nada en pantalla: se prepara **cómo habla Angular con
los endpoints** de registro y login que ya funcionan en Node.

**Archivos (todos NUEVOS):**

| Archivo | Qué es |
|---|---|
| `frontend/src/modulos/zonaCliente/_shared_/models/ICliente.ts` | Forma del cliente y su cuenta (lo que devuelve Node, sin password) |
| `frontend/src/modulos/zonaCliente/auth/models/IAuth.ts` | Lo que se manda al registro/login y lo que responde Node |
| `frontend/src/modulos/_shared_/services/ClienteService.ts` | Servicio con los métodos `registro()` y `login()` |

**Dónde encaja (MVC del profe):**
```
vista login-registro  <---->  controlador (paso 2.8)  <---->  ClienteService  ======>  Node /api/auth
      (paso 2.7)                                              (ESTE PASO)
```

**1. Los modelos (`interface`)**

Una `interface` de TypeScript describe **la forma** de un objeto: qué campos tiene y de qué tipo.
No genera código; solo sirve para que el editor y el compilador avisen si te equivocas.

> **Analogía:** es la plantilla de un formulario en papel. No es el formulario relleno, es la que dice
> "aquí va el email, aquí el teléfono". Si intentas escribir `cliente.emial`, TypeScript te avisa.

- `ICliente` / `ICuenta` → igual que lo que devuelve `Cliente.aPublico()` en Node. **No tiene `password`**:
  Node nunca la manda.
- `IDatosRegistro` / `IDatosLogin` → lo que se manda en el body. `telefono?` lleva `?` = opcional.
- `IRespuestaApi` → todas las respuestas de Node llevan `ok` y `mensaje`.
- `IRespuestaRegistro` / `IRespuestaLogin` → `extends IRespuestaApi`: tienen `ok` y `mensaje` **más** lo suyo
  (`idCliente` o `accessToken` + `cliente`). `extends` = "hereda los campos de".
- `direcciones: any[]` → de momento sin tipo concreto; se tiparán en la fase de envíos.

Los modelos del cliente van en `zonaCliente/_shared_/models` porque los usarán varias partes de la zona del cliente
(login, mi cuenta, pedidos). Los del login/registro van en `zonaCliente/auth/models` porque solo los usa esa parte.
Es la misma organización que el proyecto de PcComponentes.

**2. El servicio (`ClienteService`)**

```ts
registro(datos: IDatosRegistro): Observable<IRespuestaRegistro> {
    return this.http.post<IRespuestaRegistro>('/api/auth/registro', datos);
}
```

- **Es el único sitio que hace peticiones HTTP del cliente**, como pidió el profe en la corrección
  ("centralizar en `ClienteService` las peticiones con HttpClient"). Los controladores nunca usan `HttpClient`.
  En fases siguientes se le añadirán los métodos de perfil, direcciones y pedidos.
- Va en `modulos/_shared_/services` (junto a `EstadoService`) porque lo usarán varias zonas.
- `@Injectable({ providedIn: 'root' })` → una sola instancia para toda la app.
- `this.http.post<IRespuestaLogin>(url, datos)` → hace el POST mandando `datos` como JSON.
  El `<IRespuestaLogin>` le dice a TypeScript qué forma tendrá la respuesta.
- Devuelve un **`Observable`**: la respuesta todavía no ha llegado. La petición **no se envía hasta que alguien
  se suscribe** (`.subscribe(...)`), cosa que hará el controlador en el paso 2.8.

  > **Analogía:** el Observable es el ticket del pedido en una hamburguesería. Con el ticket aún no tienes la comida;
  > cuando la tienen lista, te avisan (`next`), o te dicen que se ha acabado (`error`).
- **Errores:** si Node responde 400, 401, 409 o 500, `HttpClient` no devuelve la respuesta normal: lanza un
  `HttpErrorResponse`. El texto que manda Node ("Email o contraseña incorrectos"...) está en `error.error.mensaje`.
  Lo usará el controlador para enseñárselo al usuario.
- Rutas relativas (`/api/auth`) → el `proxy.conf.json` las manda a Node, como en `EstadoService`.

**Pruebas hechas:**
- `ng build` compila sin errores.
- Como todavía nadie usa el servicio, Angular no lo revisa al compilar. Se comprobó aparte con un archivo temporal
  que llama a `login()` y `registro()` y lee `accessToken`, `cliente.cuenta.email` e `idCliente`: los tipos cuadran.

**Cómo probarlo tú:** todavía no hay nada que ver en pantalla. Se probará de verdad en el paso 2.8,
cuando el formulario use el servicio.

### 8.11 FASE 2 · Paso 7 – Vista del login y registro (03/12/2026)

**Qué:** nueva página `http://localhost:4200/login` con el formulario de **Iniciar sesión / Crear cuenta**,
pasado a Angular desde el `login-registro` de PcComponentes. De momento solo es la **vista**: el botón de abajo
cambia entre los dos modos, pero el formulario todavía no envía nada (eso es el paso 2.8).

**Archivos:**

| Archivo | Cambio |
|---|---|
| `zonaCliente/auth/models/ICajaTexto.ts` | NUEVO. Forma de cada caja de texto (como en PcComponentes) |
| `zonaCliente/auth/controllers/LoginRegistroController.ts` | NUEVO. Estado de la vista: modo login/registro y cajas visibles |
| `zonaCliente/auth/views/login-registro/login-registro.ts` | NUEVO. Componente de la vista |
| `zonaCliente/auth/views/login-registro/login-registro.html` | NUEVO. El formulario |
| `zonaCliente/auth/views/login-registro/login-registro.css` | NUEVO. Estilo básico oscuro |
| `app/app.routes.ts` | Ruta nueva `{ path: 'login', component: LoginRegistro }` |
| `zonaTienda/inicio/views/inicio/inicio.html` y `inicio.ts` | Botón "Iniciar sesión / Crear cuenta" que lleva a `/login` |

**Qué hay en el formulario:**

| Modo | Cajas | Extra |
|---|---|---|
| Iniciar sesión | E-mail, Contraseña | |
| Crear cuenta | Nombre, Apellidos, E-mail, Teléfono (opcional), Contraseña, Repetir contraseña | Casillas de privacidad (obligatoria) y descuentos |

Arriba hay un botón "Continuar con Google (próximamente)", desactivado: se conectará en la fase 7.

**Cómo funciona:**

1. **Las cajas se definen en una lista** en el controlador (igual que `cajasTexto` en PcComponentes):
   ```ts
   { id: 'email', placeholder: 'E-mail', type: 'email', enLogin: true, enRegistro: true }
   ```
   Cada caja dice si se ve en login, en registro o en los dos.

2. **`cajasVisibles` es un `computed`**: un signal que se **calcula** a partir de otro.
   ```ts
   readonly cajasVisibles = computed(() =>
       this.cajasTexto.filter(caja => this.enLogin() ? caja.enLogin : caja.enRegistro)
   );
   ```
   Cuando `enLogin` cambia, `cajasVisibles` se recalcula solo, y la vista se repinta sola.
   > **Analogía:** es como una celda de Excel con fórmula: si cambias la celda de la que depende, se actualiza sola.

3. **La vista pinta las cajas con `@for`** y las casillas con `@if (!ctrl.enLogin())`.
   `track caja.id` le dice a Angular cómo reconocer cada caja para no repintarlas todas.

4. **El botón de abajo** llama a `ctrl.alternarLoginRegistro()`, que cambia `enLogin` de `true` a `false` o al revés.

5. **`routerLink="/login"`** (en el inicio) y **`routerLink="/"`** (en "Volver a la tienda") navegan dentro de Angular
   **sin recargar la página**. Por eso los componentes importan `RouterLink`.

6. **`data-bs-theme="dark"`**: modo oscuro de Bootstrap 5.3. Con un solo atributo, las cajas y botones de Bootstrap
   salen en oscuro, a juego con el fondo negro.

**MVC:** igual que en el inicio, la lógica de la vista va en un **controlador** aparte (`LoginRegistroController`),
y la vista solo pinta lo que hay en `ctrl` y le avisa de los clics. En PcComponentes esto estaba dentro del propio
componente; aquí se separa para seguir el MVC que pide el profe.

**Diferencias con el de PcComponentes:**
- Se han quitado la imagen lateral, el reCaptcha y el `StoreGlobal`, que este proyecto todavía no tiene.
- Se han añadido **Apellidos** y **Teléfono**, que pide el endpoint de registro de Node.
- El filtro de cajas es más sencillo: si estás en login, las de login; si no, las de registro.

**Pruebas hechas:**
- `ng build` compila sin errores.
- Se abrió en un navegador automático: el botón del inicio lleva a `/login`; en login se ven 2 cajas
  (email y contraseña) y en registro 6 cajas más las 2 casillas; el botón de abajo cambia de un modo a otro.
  Ningún error en la consola.

**Cómo probarlo tú:** con `npm start` en `frontend`, abre http://localhost:4200, pulsa
"Iniciar sesión / Crear cuenta" y prueba el botón de abajo para cambiar de modo.

### 8.12 Cabecera con el botón "Iniciar sesión" arriba a la derecha (03/12/2026)

**Qué:** el acceso a la cuenta pasa del centro del inicio a una **cabecera** que sale arriba en **todas** las páginas:
a la izquierda "GARABATOZ" (lleva al inicio) y a la derecha el botón "Iniciar sesión" (lleva a `/login`).

**Por qué:** es donde la gente busca la cuenta en cualquier tienda, y así el cliente puede mirar los productos
sin que le pidan nada. Solo tendrá que entrar cuando quiera añadir algo al carrito (ver `PLAN.md`, paso 4.2).

**Archivos:**

| Archivo | Cambio |
|---|---|
| `modulos/_shared_/views/cabecera/cabecera.ts` | NUEVO. Componente de la cabecera |
| `modulos/_shared_/views/cabecera/cabecera.html` | NUEVO. Marca a la izquierda, botón a la derecha |
| `modulos/_shared_/views/cabecera/cabecera.css` | NUEVO. Borde de abajo y la marca con la fuente grafiti |
| `app/app.html` | `<app-cabecera />` encima del `<router-outlet />` |
| `app/app.ts` | Importa `Cabecera` |
| `zonaTienda/inicio/views/inicio/inicio.html` y `inicio.ts` | Se quita el botón del centro (y el `RouterLink` que ya no hace falta) |

**Cómo funciona:**

- **`app.html` es el "marco" de toda la web.** Lo que se pone ahí sale siempre; el `<router-outlet />` es el hueco
  donde cambia la página según la URL. Al poner `<app-cabecera />` encima, la cabecera sale en todas las páginas.
  > **Analogía:** `app.html` es el marco de un cuadro y `<router-outlet />` el lienzo que se cambia.
  > La cabecera va pegada al marco, así que no se mueve al cambiar el lienzo.
- **Va en `modulos/_shared_/views`** porque es de toda la web, no de una zona concreta (igual que la carpeta
  `_shared_/views` de PcComponentes).
- **No tiene controlador:** ahora mismo solo son dos enlaces, sin estado ni lógica. Cuando el cliente haya iniciado
  sesión (paso 2.9) enseñará su nombre, y entonces tendrá controlador.
- `d-flex justify-content-between` (Bootstrap) → pone un elemento a cada extremo: marca a la izquierda, botón a la derecha.
- La marca usa la misma fuente grafiti que el título (`Sedgwick Ave Display`).

**Pruebas hechas:** `ng build` sin errores; en un navegador automático el botón de la cabecera lleva a `/login`
y "GARABATOZ" vuelve a `/`.

### 8.13 Un único servicio para todas las peticiones: `ApiService` (03/12/2026)

**Qué:** `EstadoService` y `ClienteService` se juntan en **un solo servicio**, `ApiService`. Es el **único archivo
de todo el frontend que usa `HttpClient`**: todas las peticiones de Angular a Node salen de ahí.

**Por qué:** lo pidió el profe: centralizar las peticiones en un único servicio, en vez de tenerlas repartidas.

> **Aviso:** los apartados anteriores (5.3 y 8.10) explican `EstadoService` y `ClienteService` tal como eran entonces.
> Desde este cambio ya no existen: su código está dentro de `ApiService`.

**Archivos:**

| Archivo | Cambio |
|---|---|
| `_shared_/services/ApiService.ts` | NUEVO. Métodos `comprobarEstado()`, `registro()` y `login()` |
| `_shared_/services/EstadoService.ts` | BORRADO (su método está ahora en `ApiService`) |
| `_shared_/services/ClienteService.ts` | BORRADO (sus métodos están ahora en `ApiService`) |
| `zonaTienda/inicio/controllers/InicioController.ts` | Usa `ApiService` en vez de `EstadoService` |
| `zonaCliente/auth/controllers/LoginRegistroController.ts` | Solo comentarios: ahora nombra `ApiService` |

**Antes y después:**
```
antes:    InicioController        → EstadoService   → GET  /api/estado
          (login, en el 2.8)      → ClienteService  → POST /api/auth/registro, /api/auth/login

ahora:    InicioController        ┐
          LoginRegistroController ┴→ ApiService     → todas las peticiones a /api/...
```

**Cómo está organizado `ApiService`:**

- **La URL base se escribe una sola vez:** `private readonly urlBase = '/api';`. Cada método construye su dirección
  a partir de ella: `` `${this.urlBase}/auth/login` ``. Si algún día el servidor cambia de dirección
  (por ejemplo, al subirlo a internet), solo se cambia esa línea.
  - `` `...${...}...` `` son *template strings*: texto entre comillas invertidas donde `${}` mete el valor de una variable.
- **Métodos agrupados por tema**, separados con un comentario (`ESTADO DEL SERVIDOR`, `AUTENTICACION`...).
  Cuando lleguen productos, carrito, direcciones y pedidos, se añadirá un bloque por tema. Así no se convierte en un lío.
- **En el paso 2.9**, el token del login (`Authorization: Bearer ...`) también se añadirá desde aquí,
  así que quedará en un solo sitio.

> **Analogía:** es la única ventanilla de un ayuntamiento. Da igual qué trámite quieras hacer:
> todos pasan por la misma ventanilla, y cada trámite tiene su formulario (su método).

**Cómo comprobar que está centralizado:** buscar `HttpClient` en el frontend (en VS Code, **Ctrl + Shift + F**).
Solo debe salir en `ApiService.ts` y en `app.config.ts` (que solo lo activa con `provideHttpClient()`).

**Pruebas hechas:** `ng build` sin errores; comprobación de tipos de `registro()` y `login()`;
ninguna referencia a los servicios antiguos en el código.

**Cómo probarlo tú:** recarga http://localhost:4200. El mensaje verde del inicio ya sale de `ApiService`:
si lo ves, funciona.

### 8.14 Limpieza: quitar archivos y configuración que no se usan (03/12/2026)

**Qué:** se revisó todo el proyecto buscando archivos sueltos. Todo el código escrito se usa; lo que sobraba
era lo que Angular crea automáticamente al empezar un proyecto.

**Quitado:**

| Qué | Por qué sobraba |
|---|---|
| `frontend/README.md` | README de ejemplo de Angular, en inglés. Repetía el `README.md` principal |
| `frontend/src/app/app.css` | Estaba vacío. Se quita también su línea `styleUrl` en `app.ts` |
| `frontend/tsconfig.spec.json` | Configuración para tests automáticos, que no hacemos |
| Script `"test"` y paquetes `vitest` y `jsdom` en `frontend/package.json` | Lo mismo: herramientas de tests |
| Bloque `"test"` en `frontend/angular.json` | Lo mismo |
| Línea `"analytics"` en `frontend/angular.json` | La añade Angular al responder si quieres compartir estadísticas. No es del proyecto |

**Se deja, aunque lo parezca:**

| Qué | Por qué se queda |
|---|---|
| `frontend/.vscode/` | Configuración de VS Code (extensión recomendada, depurar). No afecta al proyecto |
| `frontend/public/favicon.ico` | Es el icono de la pestaña. Ahora es el de Angular; se cambiará en la fase 8 |
| `.editorconfig`, `.prettierrc` | Le dicen a VS Code cómo formatear el código |
| `find`, `updateOne`, `deleteOne` de `DbService` | Aún no se usan, pero hacen falta en las próximas fases |
| `desconectar()` de `DbService` | Para cerrar bien la conexión en el despliegue |

**Los `package-lock.json` ahora se suben a GitHub.** No sobran: apuntan la versión **exacta** de cada paquete
instalado. Así, en casa, en el instituto y en el ordenador del profe se instala exactamente lo mismo.
> **Analogía:** el `package.json` dice "quiero Bootstrap 5.3 o parecido"; el `package-lock.json` dice
> "instalé exactamente la 5.3.9". Es la diferencia entre "una pizza mediana" y el ticket con todo lo que llevaba.

**Nota:** `vitest` sigue apareciendo dentro del `package-lock.json`, pero ya no es nuestro: es una dependencia
opcional del propio Angular.

**Para que Angular no vuelva a meter la línea `"analytics"`**, en cada ordenador una vez:
```
npx ng analytics disable --global
```

### 8.15 FASE 2 · Paso 8 – El formulario de login y registro funciona (03/12/2026)

**Qué:** el formulario de `/login` ya **crea cuentas e inicia sesión de verdad** contra Node, y enseña los errores.
Al crear una cuenta, inicia sesión directamente. Al iniciar sesión, vuelve a la página de la que venía el cliente.

**Archivos:**

| Archivo | Cambio |
|---|---|
| `zonaCliente/auth/controllers/LoginRegistroController.ts` | Datos del formulario, comprobaciones, envío con `ApiService`, errores y éxito |
| `zonaCliente/auth/views/login-registro/login-registro.html` | Las cajas avisan al controlador al escribir; mensajes rojo/verde; `<form>` para enviar con Enter |

**Recorrido al pulsar "Iniciar sesión":**
```
vista (form submit)
  → ctrl.enviar()
      1. COMPROBAR en el navegador     ¿faltan datos?  → mensaje rojo, no se llama a Node
      2. ApiService.login({ email, password })  ======>  POST /api/auth/login
             next  → mensaje verde "Hola, Paulo. Sesion iniciada" → a los 1,5 s vuelve a la página de origen
             error → mensaje rojo con el texto que manda Node ("Email o contraseña incorrectos")
```

**Recorrido al pulsar "Crear cuenta":**
```
ctrl.enviar()
   1. COMPROBAR   nombre, apellidos, email, contraseña >= 8, las dos contraseñas iguales, privacidad marcada
   2. ApiService.registro(...)  → si va bien, ApiService.login(...) con el mismo email y contraseña
```

**Lo importante del controlador:**

- **Los datos del formulario están en un signal:** `datos = signal<Record<string, string>>({})`.
  `Record<string, string>` = un objeto con textos dentro: `{ email: '...', password: '...' }`.
- **`actualizarCampo(id, valor)`** se llama con cada letra que se escribe:
  ```ts
  this.datos.set({ ...this.datos(), [id]: valor });
  ```
  - `...this.datos()` copia todo lo que ya había, y `[id]: valor` cambia solo esa caja.
  - Se crea un objeto **nuevo** porque un signal solo avisa del cambio si le das algo nuevo, no si modificas el que tiene.
- **Se comprueba en el navegador antes de llamar a Node** (`_validarLogin`, `_validarRegistro`): así el usuario ve
  el error al momento, sin esperar al servidor. **Node lo vuelve a comprobar** igualmente (paso 2.2):
  el navegador se puede saltar, el servidor no.
- **"Repetir contraseña" solo se comprueba aquí**: Node no la recibe, solo le llega la contraseña buena.
- **Las contraseñas no se recortan** (`trim`): un espacio puede ser parte de la contraseña. El resto de cajas sí.
- **`subscribe({ next, error })`**: aquí es donde por fin se envía la petición (el ticket de la hamburguesería del 2.6).
  - `next` → ha ido bien.
  - `error` → Node respondió 400/401/409/500, o no respondió. El texto de Node está en `err.error.mensaje`;
    si no hay (servidor apagado), se enseña "No se ha podido conectar con el servidor".
- **`cargando`** desactiva el botón y enseña un spinner mientras se espera a Node: así no se envía dos veces.
- **Volver a la página de origen:** se lee el parámetro `volver` de la URL. Por ejemplo, en la fase 4, al pulsar
  "añadir al carrito" sin sesión se irá a `/login?volver=/producto/123`, y al entrar se volverá al producto.
  Si no hay `volver`, al inicio. Se usa `Router.navigateByUrl()` para navegar desde código.

**Lo importante de la vista:**

- **`<form (submit)="$event.preventDefault(); ctrl.enviar()">`**: con un `<form>`, pulsar **Enter** también envía.
  `preventDefault()` evita que el navegador recargue la página (lo que hace un formulario por defecto).
- **El botón principal es `type="submit"`** (envía el form); el de cambiar de modo es `type="button"` (no lo envía).
- **`(input)="ctrl.actualizarCampo(caja.id, $any($event.target).value)"`**: avisa al controlador de cada letra.
  `$event.target` es la caja; `$any(...)` le dice a TypeScript "confía en mí, tiene `.value`".
- **`[value]="ctrl.datos()[caja.id] ?? ''"`**: la caja enseña lo que hay guardado. Así, si escribes el email
  y cambias de modo, el email sigue escrito.
- **Casillas:** `[checked]` enseña el valor y `(change)` lo guarda en su signal.

**Aviso:** todavía **no se guarda la sesión**. Al recargar la página, se pierde. Guardar el token en el navegador
y enseñar el nombre en la cabecera es el paso 2.9.

**Pruebas hechas** (navegador automático contra las rutas reales de Node, con una base de datos de prueba en memoria):

| Prueba | Resultado |
|---|---|
| Iniciar sesión sin escribir nada | Escribe tu email y tu contraseña |
| Email que no existe (enviado con Enter) | Email o contraseña incorrectos (mensaje de Node) |
| Cambiar a "Crear cuenta" con el email escrito | El email sigue escrito |
| Contraseñas distintas | Las contraseñas no coinciden |
| Sin marcar privacidad | Debes aceptar la politica de privacidad |
| Registro correcto | Hola, Paulo. Sesion iniciada → vuelve al inicio |
| Registro con el mismo email en mayúsculas | Ya existe una cuenta con ese email (mensaje de Node) |
| Contraseña mala | Email o contraseña incorrectos |
| Login correcto | Hola, Paulo. Sesion iniciada |

**Cómo probarlo tú:** con el backend (`npm run dev`) y el frontend (`npm start`) arrancados, pulsa "Iniciar sesión"
en la cabecera, crea una cuenta y prueba los errores de la tabla. En Atlas verás el cliente nuevo.

