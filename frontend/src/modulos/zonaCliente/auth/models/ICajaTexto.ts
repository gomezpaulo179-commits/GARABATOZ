//MODELO de una caja de texto del formulario de login/registro
//(misma idea que ICajaTexto del proyecto de PcComponentes: las cajas se definen en una lista y la vista las pinta con un @for)
export interface ICajaTexto {
    id: string;             // id del <input> y nombre del dato que se mandara a node (email, password...)
    placeholder: string;    // texto que se ve dentro de la caja
    type: string;           // text, email, password, tel...
    enLogin: boolean;       // ¿se ve en "Iniciar sesion"?
    enRegistro: boolean;    // ¿se ve en "Crear cuenta"?
}
