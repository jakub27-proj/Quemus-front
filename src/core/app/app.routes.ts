import { Routes } from '@angular/router';
import { Login } from '../login/login';
import { CreateGame } from '../../features/game-create/game-create';
import { authGuard } from '../guards/auth-guard';
import { GameCore } from '../../features/game-core/game-core';
import {JoinGame} from '../../features/join-game/join-game';
import { EndGame } from '../../features/end-game/end-game';
import { KickError } from '../errors/kick-error/kick-error';
import { ErrorDisplay } from '../errors/error-display/error-display';


export const routes: Routes = [
    {
        path:"login",
        component: Login,
        title: "Login"
    },
    {
        path: "create/:id",
        component: CreateGame,
        title: "Create game",
        canActivate: [authGuard]
    },
    {
        path: "join",
        component: JoinGame,
        title: "Join Game",
        canActivate: [authGuard]
    },
    {
        path: "game/:id",
        component: GameCore,
        title: "QueMus"
    },
    {
        path: "end/:id",
        component: EndGame,
        title: "Results"
    },
    {
        path: "kick",
        component: KickError,
        title: "Removed"
    },
    {
        path: "error",
        component: ErrorDisplay,
        title: "Error"
    }
];
