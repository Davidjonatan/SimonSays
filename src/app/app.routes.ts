import { Routes } from '@angular/router';
import { WelcomeComponent } from './components/welcome/welcome.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { 
    path: '', 
    component: WelcomeComponent, 
    canActivate: [authGuard] 
  },
  { 
    path: 'crear', 
    loadComponent: () => import('./components/crear-partida/crear-partida.component')
      .then(m => m.CrearPartidaComponent),
    canActivate: [authGuard]
  },
  { 
    path: 'lobby', 
    loadComponent: () => import('./components/lobby-listar/lobby-listar.component')
      .then(m => m.LobbyListarComponent),
    canActivate: [authGuard]
  },
  { 
    path: 'jugar', 
    loadComponent: () => import('./components/jugar-partida/jugar-partida.component')
      .then(m => m.JugarPartidaComponent),
    canActivate: [authGuard]
  },
  { 
    path: 'mis-partidas', 
    loadComponent: () => import('./components/mis-partidas/mis-partidas.component')
      .then(m => m.MisPartidasComponent),
    canActivate: [authGuard]
  },
  { 
    path: 'login', 
    loadComponent: () => import('./components/login/login.component')
      .then(m => m.LoginComponent)
  },
  { 
    path: 'registro', 
    loadComponent: () => import('./components/registro/registro.component')
      .then(m => m.RegistroComponent)
  },
  { path: '**', redirectTo: 'lobby' }
];
