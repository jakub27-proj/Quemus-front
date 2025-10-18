import { Routes } from '@angular/router';
import { Login } from '../login/login';
import { CreateGame } from '../../features/game-create/game-create';
import { authGuard } from '../guards/auth-guard';
import { GameCore } from '../../features/game-core/game-core';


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
    },
    {
        path: "game/:id",
        component: GameCore,
        title: "QueMus"
    }
];
