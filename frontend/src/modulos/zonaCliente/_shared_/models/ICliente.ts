//MODELO del cliente en Angular: la forma de los datos que devuelve nodejs (Cliente.aPublico en el backend).
//Igual que el modelo Cliente.js de node, pero aqui solo describe los TIPOS para que TypeScript avise de errores.
//(misma idea que cliente.ts y Cuenta.ts del proyecto de PcComponentes)

export interface ICuenta {
    email: string;
    telefono: string;
    activada: boolean;
    fechaCreacion: number;      // milisegundos (Date.now() en node)
    imagenAvatar: string;
    aceptaNovedades: boolean;
    //OJO: no hay password. Nodejs nunca la manda al frontend
}

export interface ICliente {
    id: string;                 // el _id de mongo convertido a texto
    nombre: string;
    apellidos: string;
    cuenta: ICuenta;
    direcciones: any[];         // se tipan en la fase de envios (modelo IDireccion)
    pedidos: any[];             // se tipan en la fase de pedidos (modelo IPedido)
    favoritos: any[];
}
