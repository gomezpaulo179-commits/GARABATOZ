//GUARD: el "portero" de Angular para las paginas PRIVADAS (mi cuenta, carrito, pedidos...).
//Se pone en la ruta (app.routes.ts) con  canActivate: [sesionGuard]
//  - si hay sesion  -> deja entrar
//  - si no          -> manda a /login?volver=<la pagina que queria ver>  (y al entrar, vuelve alli)
//OJO: esto solo ordena la navegacion. La seguridad DE VERDAD esta en nodejs (verificarAccessToken):
//aunque alguien se saltara el guard, sin token valido nodejs no le da ningun dato.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/SesionService';

export const sesionGuard: CanActivateFn = (_ruta, estado) => {
    const sesionService = inject(SesionService);
    const router = inject(Router);

    if (sesionService.haySesion()) {
        return true;
    }
    return router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};
