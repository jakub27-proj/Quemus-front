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
        path: "online",
        component: CreateGame,
        title: "Play online",
        canActivate: [authGuard]
    },
    {
        path: "offline",
        component: CreateGame,
        title: "Play offline",
        canActivate: [authGuard]
    }
];
