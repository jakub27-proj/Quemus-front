import { Routes } from '@angular/router';
import { Login } from '../login/login';

export const routes: Routes = [
    {
        path:"login",
        component: Login,
        title: "Login"
    },
    {
        path: "online",
        component: Login,
        title: "Play online"
    },
    {
        path: "offline",
        component: Login,
        title: "Play offline"
    }
];
