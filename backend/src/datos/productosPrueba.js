//DATOS de prueba: las prendas con las que se llena la tienda mientras no hay un panel para darlas de alta.
//Cada una se pasa por Producto.crear() antes de guardarla (ver scripts/cargarProductos.js).
//Precios en CENTIMOS (4999 = 49,99 €). Las fotos se añadiran mas adelante (fase 7, Cloudinary).
//genero: 'hombre' o 'mujer' (cada prenda sale solo en su parte de la tienda)

//tallas de ropa: se pasa el stock de cada talla en orden
const TALLAS_HOMBRE = (stocks) => ['S', 'M', 'L', 'XL'].map((talla, i) => ({ talla, stock: stocks[i] }));
const TALLAS_MUJER = (stocks) => ['XS', 'S', 'M', 'L'].map((talla, i) => ({ talla, stock: stocks[i] }));
const TALLA_UNICA = (stock) => [{ talla: 'Unica', stock }];

export const productosPrueba = [
    //---------- CAMISETAS ----------
    { nombre: 'Camiseta Tag Negra', seccion: 'camisetas', genero: 'hombre', precio: 2499, destacado: true,
      descripcion: 'Camiseta oversize de algodón grueso con el tag GARABATOZ en la espalda.', tallas: TALLAS_HOMBRE([5, 8, 6, 3]) },
    { nombre: 'Camiseta Spray Blanca', seccion: 'camisetas', genero: 'mujer', precio: 2299,
      descripcion: 'Camiseta blanca con salpicaduras de spray estampadas.', tallas: TALLAS_MUJER([4, 6, 0, 2]) },
    { nombre: 'Camiseta Throw-Up', seccion: 'camisetas', genero: 'hombre', precio: 2699,
      descripcion: 'Letras burbuja en el pecho, corte amplio de los 2000.', tallas: TALLAS_HOMBRE([3, 5, 5, 4]) },
    { nombre: 'Top Crop Tag', seccion: 'camisetas', genero: 'mujer', precio: 1999, destacado: true,
      descripcion: 'Top corto ajustado con el tag GARABATOZ bordado.', tallas: TALLAS_MUJER([4, 6, 5, 2]) },

    //---------- SUDADERAS ----------
    { nombre: 'Sudadera Muro Gris', seccion: 'sudaderas', genero: 'hombre', precio: 5499, destacado: true,
      descripcion: 'Sudadera con capucha y estampado de pared de ladrillo con grafitis.', tallas: TALLAS_HOMBRE([2, 6, 4, 2]) },
    { nombre: 'Sudadera Bomb Negra', seccion: 'sudaderas', genero: 'hombre', precio: 5999,
      descripcion: 'Sudadera oversize con el logo en relieve.', tallas: TALLAS_HOMBRE([0, 3, 3, 1]) },
    { nombre: 'Sudadera Crewneck Roja', seccion: 'sudaderas', genero: 'mujer', precio: 4999,
      descripcion: 'Sudadera sin capucha, cuello redondo, bordado pequeño en el pecho.', tallas: TALLAS_MUJER([4, 4, 4, 4]) },
    { nombre: 'Sudadera Crop Spray', seccion: 'sudaderas', genero: 'mujer', precio: 4499,
      descripcion: 'Sudadera corta con capucha y efecto spray en las mangas.', tallas: TALLAS_MUJER([3, 5, 4, 0]) },

    //---------- PANTALONES ANCHOS ----------
    { nombre: 'Baggy Denim Azul', seccion: 'pantalones-anchos', genero: 'hombre', precio: 6499, destacado: true,
      descripcion: 'Vaquero muy ancho de tiro bajo, como los de los raperos de los 2000.', tallas: TALLAS_HOMBRE([3, 5, 5, 2]) },
    { nombre: 'Cargo Ancho Negro', seccion: 'pantalones-anchos', genero: 'hombre', precio: 5999,
      descripcion: 'Pantalón cargo con bolsillos laterales y cordón en el bajo.', tallas: TALLAS_HOMBRE([2, 4, 3, 0]) },
    { nombre: 'Baggy Denim Celeste', seccion: 'pantalones-anchos', genero: 'mujer', precio: 5999,
      descripcion: 'Vaquero ancho de tiro medio en azul claro.', tallas: TALLAS_MUJER([2, 4, 4, 3]) },

    //---------- CHANDAL ----------
    { nombre: 'Chaqueta Chándal Retro', seccion: 'chandal', genero: 'hombre', precio: 5499,
      descripcion: 'Chaqueta de chándal brillante con franjas laterales.', tallas: TALLAS_HOMBRE([3, 3, 3, 3]) },
    { nombre: 'Pantalón Chándal Retro', seccion: 'chandal', genero: 'hombre', precio: 3999,
      descripcion: 'Pantalón a juego con la chaqueta, con botones laterales.', tallas: TALLAS_HOMBRE([2, 5, 4, 2]) },
    { nombre: 'Chaqueta Chándal Terciopelo', seccion: 'chandal', genero: 'mujer', precio: 4999,
      descripcion: 'Chaqueta de terciopelo con cremallera y el logo en el pecho.', tallas: TALLAS_MUJER([3, 4, 4, 2]) },
    { nombre: 'Pantalón Chándal Terciopelo', seccion: 'chandal', genero: 'mujer', precio: 3999,
      descripcion: 'Pantalón de terciopelo a juego, de pernera ancha.', tallas: TALLAS_MUJER([3, 4, 4, 2]) },

    //---------- GORRAS ----------
    { nombre: 'Gorra Snapback Tag', seccion: 'gorras', genero: 'hombre', precio: 2999, destacado: true,
      descripcion: 'Snapback de visera plana con el tag bordado.', tallas: TALLA_UNICA(10) },
    { nombre: 'Gorra Trucker Spray', seccion: 'gorras', genero: 'mujer', precio: 2499,
      descripcion: 'Gorra de rejilla con estampado de spray.', tallas: TALLA_UNICA(0) },
];
