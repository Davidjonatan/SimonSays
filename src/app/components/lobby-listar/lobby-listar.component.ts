import { Component, OnDestroy, OnInit } from '@angular/core';
import { GameService } from '../../services/game';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lobby-listar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lobby-listar.component.html',
  styleUrls: ['./lobby-listar.component.scss']
})
export class LobbyListarComponent implements OnInit, OnDestroy {
  partidas: any[] = [];
  mensaje = '';
  pollingInterval: any = null;

  colorPalette = [
    { name: 'Rojo', value: 'red', hex: '#ef4444' },
    { name: 'Azul', value: 'blue', hex: '#3b82f6' },
    { name: 'Verde', value: 'green', hex: '#22c55e' },
    { name: 'Amarillo', value: 'yellow', hex: '#fde047' },
    { name: 'Naranja', value: 'orange', hex: '#fb923c' },
    { name: 'Morado', value: 'purple', hex: '#a21caf' },
    { name: 'Rosa', value: 'pink', hex: '#ec4899' },
    { name: 'Cian', value: 'cyan', hex: '#06b6d4' },
    { name: 'Lima', value: 'lime', hex: '#84cc16' },
    { name: 'Negro', value: 'black', hex: '#18181b' },
    { name: 'Blanco', value: 'white', hex: '#f4f4f5' },
    { name: 'Magenta', value: 'magenta', hex: '#d946ef' },
    { name: 'Turquesa', value: 'turquoise', hex: '#14b8a6' },
    { name: 'Celeste', value: 'sky', hex: '#38bdf8' },
    { name: 'Dorado', value: 'gold', hex: '#fbbf24' },
    { name: 'Coral', value: 'coral', hex: '#fb7185' },
    { name: 'Violeta', value: 'violet', hex: '#8b5cf6' },
    { name: 'Verde Pastel', value: 'pastel-green', hex: '#bbf7d0' },
    { name: 'Azul Pastel', value: 'pastel-blue', hex: '#bae6fd' },
    { name: 'Rosa Pastel', value: 'pastel-pink', hex: '#fbcfe8' },
    { name: 'Naranja Neón', value: 'neon-orange', hex: '#ff6d00' },
    { name: 'Verde Neón', value: 'neon-green', hex: '#39ff14' },
    { name: 'Azul Neón', value: 'neon-blue', hex: '#00e6ff' },
    { name: 'Rosa Neón', value: 'neon-pink', hex: '#ff4da6' }
  ];

  constructor(
    private gameService: GameService,
    public userService: UserService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cargarPartidas();
    this.setupPolling();
  }

  ngOnDestroy() {
    this.clearPolling();
  }

  setupPolling() {
    this.clearPolling();
    this.pollingInterval = setInterval(() => {
      this.cargarPartidas();
    }, 2000);
  }

  clearPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }




cargarPartidas() {
  this.gameService.listarPartidas().subscribe({
    next: (res: any) => {
      if(res && res.success && Array.isArray(res.data)) {
        this.partidas = res.data;
        console.log('Partidas cargadas:', this.partidas);
      } else {
        this.partidas = [];
        console.warn('Respuesta inválida al listar partidas:', res);
      }
    },
    error: (err) => {
      console.error('Error al cargar partidas:', err);
      this.partidas = [];
    }
  });
}
  unirse(partidaId: number) {
    const user = this.userService.getUserFromStorage();
    const user_id = user?.id;
    if (!user_id) {
      this.mensaje = 'Debes iniciar sesión para unirte a una sala.';
      return;
    }
    this.gameService.unirseAPartida(partidaId, user_id).subscribe({
      next: () => {
        this.mensaje = '¡Unido! Redirigiendo...';
        setTimeout(() => {
          this.router.navigate(['/jugar'], { queryParams: { partidaId } });
        }, 800);
      },
      error: (err) => {
        this.mensaje = 'No se pudo unir: ' + (err.error?.message || err.message);
      }
    });
  }

  parseColores(colores: string): string[] {
    try {
      return JSON.parse(colores);
    } catch {
      return [];
    }
  }

  parseJugadores(jugadores: any): any[] {
    if (Array.isArray(jugadores)) return jugadores;
    if (typeof jugadores === 'string') {
      try {
        return JSON.parse(jugadores);
      } catch {
        return [];
      }
    }
    return [];
  }

  crearPartida() {
    this.router.navigate(['/crear']);
  }

  yaEstaEnPartida(jugadores: any): boolean {
    const userId = this.userService.getUserFromStorage()?.id;
    return this.parseJugadores(jugadores).some(j => j == userId);
  }

  getColorHex(value: string): string {
    return this.colorPalette.find(c => c.value === value)?.hex || value;
  }
}
