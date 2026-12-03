# PLAN DEL PROYECTO GARABATOZ

Todos los pasos del proyecto y su estado. Es el **único sitio** donde se lleva la cuenta de qué está hecho y qué falta.

- La explicación detallada de cada paso hecho está en [SEGUIMIENTO.md](SEGUIMIENTO.md).
- El porqué de cada decisión está en [DECISIONES.md](DECISIONES.md).
- Los pasos pendientes son una estimación: alguno se puede partir en dos o juntar con otro.
- **Cómo se compra:** el cliente puede ver los productos sin cuenta. Solo al añadir algo al carrito se le pide
  iniciar sesión o crear una cuenta.

**Progreso: 10 de 56 pasos hechos** (50 obligatorios + 6 opcionales).

| Fase | Hechos |
|---|---|
| Fase 1 – Esqueleto del proyecto | 1 / 1 |
| Fase 2 – Registro e inicio de sesión | 8 / 9 |
| Fase 3 – Tienda | 0 / 7 |
| Fase 4 – Carrito | 0 / 5 |
| Fase 5 – Mi cuenta y direcciones de envío | 0 / 7 |
| Fase 6 – Pedidos y pago | 0 / 6 |
| Fase 7 – APIs extra | 0 / 10 |
| Fase 8 – Diseño negro con grafitis | 1 / 7 |
| Fase 9 – Despliegue | 0 / 4 |

## Fase 1 – Esqueleto del proyecto

- [x] **1.1** Angular + Bootstrap, servidor Express y conexión con MongoDB Atlas · [explicación](SEGUIMIENTO.md#5-fase-1--esqueleto-del-proyecto-hecha)

## Fase 2 – Registro e inicio de sesión

- [x] **2.1** Modelo del cliente (`Cliente.js`): qué datos se guardan de cada cliente · [explicación](SEGUIMIENTO.md#83-fase-2--paso-1--modelo-del-cliente-25112026)
- [x] **2.2** Endpoint `POST /api/auth/registro` con validación · [explicación](SEGUIMIENTO.md#84-fase-2--paso-2--endpoint-de-registro-25112026)
- [x] **2.3** Cifrar la contraseña con bcrypt · [explicación](SEGUIMIENTO.md#86-fase-2--paso-3--cifrar-la-contraseña-con-bcrypt-25112026)
- [x] **2.4** Endpoint `POST /api/auth/login` que devuelve el token JWT · [explicación](SEGUIMIENTO.md#87-fase-2--paso-4--login-con-token-jwt-30112026)
- [x] **2.5** Middleware `verificarAccessToken` y una ruta protegida de prueba · [explicación](SEGUIMIENTO.md#89-fase-2--paso-5--middleware-verificaraccesstoken-y-ruta-protegida-30112026)
- [x] **2.6** Angular: modelo del cliente y servicio de peticiones a `/api/auth` (ahora en `ApiService`, ver [cambio](SEGUIMIENTO.md#813-un-único-servicio-para-todas-las-peticiones-apiservice-03122026)) · [explicación](SEGUIMIENTO.md#810-fase-2--paso-6--modelos-del-cliente-y-clienteservice-en-angular-03122026)
- [x] **2.7** Vista del login/registro (solo HTML), pasada a Angular desde PcComponentes · [explicación](SEGUIMIENTO.md#811-fase-2--paso-7--vista-del-login-y-registro-03122026)
- [x] **2.8** Controlador que une la vista del login/registro con el servicio (al entrar, vuelve a la página de la que venía) · [explicación](SEGUIMIENTO.md#815-fase-2--paso-8--el-formulario-de-login-y-registro-funciona-03122026)
- [ ] **2.9** Guardar el token en el navegador y proteger las páginas privadas

## Fase 3 – Tienda

- [ ] **3.1** Modelo del producto (nombre, precio, sección, tallas, fotos...)
- [ ] **3.2** Meter productos de prueba en Mongo
- [ ] **3.3** Endpoint para listar productos
- [ ] **3.4** Endpoint para listar productos de una sección
- [ ] **3.5** Vista del catálogo
- [ ] **3.6** Menú de secciones: camisetas, sudaderas, pantalones anchos, chándal, gorras
- [ ] **3.7** Ficha de producto con selección de talla

## Fase 4 – Carrito

- [ ] **4.1** Servicio del carrito en Angular
- [ ] **4.2** Botón "añadir al carrito": si el cliente no ha iniciado sesión, le lleva a iniciar sesión o crear cuenta y, al terminar, vuelve al producto
- [ ] **4.3** Vista del carrito con el total
- [ ] **4.4** Cambiar cantidades y quitar productos
- [ ] **4.5** Guardar el carrito para que no se pierda al recargar

## Fase 5 – Mi cuenta y direcciones de envío

- [ ] **5.1** Endpoints en Node que piden provincias y poblaciones a GeoAPI (gateway)
- [ ] **5.2** Modelos de dirección, provincia y población
- [ ] **5.3** Alta de dirección
- [ ] **5.4** Modificar dirección
- [ ] **5.5** Eliminar dirección (si era la predeterminada, otra pasa a serlo)
- [ ] **5.6** Vista de la libreta de direcciones
- [ ] **5.7** Modal con el formulario de dirección

## Fase 6 – Pedidos y pago

- [ ] **6.1** Modelo del pedido
- [ ] **6.2** Confirmar la compra (carrito + dirección de envío)
- [ ] **6.3** Stripe en modo prueba en Node
- [ ] **6.4** Pantalla de pago
- [ ] **6.5** Pantalla de confirmación del pedido
- [ ] **6.6** Historial de pedidos del cliente

## Fase 7 – APIs extra

- [ ] **7.1** Login con Google: crear las credenciales en Google Cloud
- [ ] **7.2** Login con Google: endpoint en Node que verifica la cuenta
- [ ] **7.3** Login con Google: botón en la vista del login
- [ ] **7.4** Login con Google: unirlo con el login normal (mismo token JWT)
- [ ] **7.5** *(Opcional)* Cloudinary: crear la cuenta y las claves
- [ ] **7.6** *(Opcional)* Cloudinary: servicio en Node para subir imágenes
- [ ] **7.7** *(Opcional)* Cloudinary: panel para subir las fotos de los productos
- [ ] **7.8** *(Opcional)* Cloudinary: mostrar las fotos en la tienda
- [ ] **7.9** *(Opcional)* Nodemailer: servicio de envío de emails
- [ ] **7.10** *(Opcional)* Nodemailer: email de bienvenida y de confirmación del pedido

## Fase 8 – Diseño negro con grafitis

- [x] **8.1** Título GARABATOZ en estilo grafiti (adelantado) · [explicación](SEGUIMIENTO.md#81-título-garabatoz-en-estilo-grafiti-25112026) · [letras más gordas](SEGUIMIENTO.md#82-letras-del-título-más-gordas-25112026)
- [ ] **8.2** Menú de navegación (ya hay una cabecera básica con la marca y el botón "Iniciar sesión": ver [explicación](SEGUIMIENTO.md#812-cabecera-con-el-botón-iniciar-sesión-arriba-a-la-derecha-03122026))
- [ ] **8.3** Pie de página
- [ ] **8.4** Fondos con grafitis originales
- [ ] **8.5** Estilo de botones y formularios
- [ ] **8.6** Tarjetas de producto
- [ ] **8.7** Adaptar todo a móvil

## Fase 9 – Despliegue

- [ ] **9.1** Preparar las variables de entorno para producción
- [ ] **9.2** Subir el backend a Render
- [ ] **9.3** Subir el frontend a Vercel
- [ ] **9.4** Probar todo online
