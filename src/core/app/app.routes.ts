import { Routes } from '@angular/router';
import { Login } from '../login/login';
import { CreateGame } from '../../shared/game-create/game-create';
import { authGuard } from '../guards/auth-guard';


export const routes: Routes = [
    {
        path:"login",
        component: Login,
        title: "Login"
    },
    {
        path: "online/:isonline",
        component: CreateGame,
        title: "Play online",
        canActivate: [authGuard]
    }
];
