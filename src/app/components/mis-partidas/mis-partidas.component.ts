import { Component, OnInit } from '@angular/core';
import { GameService } from '../../services/game';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mis-partidas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mis-partidas.component.html'
})
export class MisPartidasComponent implements OnInit {
  partidas: any[] = [];
  mensaje = '';
  user_id = 0; // Simulación de usuario logueado

  constructor(private gameService: GameService) {}

  ngOnInit() {
    this.cargarMisPartidas();
  }

  cargarMisPartidas() {
    this.gameService.misPartidas(this.user_id).subscribe({
      next: (res) => {
        this.partidas = res.data || [];
        this.mensaje = '';
      },
      error: (err) => {
        this.mensaje = 'Error al cargar tus partidas: ' + (err.error?.message || err.message);
      }
    });
  }

  // Modificado: Si la partida está en curso, solo muestra el último color
  parseColores(colores: string, enCurso: boolean): string[] {
    try {
      const arr = JSON.parse(colores);
      if (enCurso && arr.length > 0) {
        return [arr[arr.length - 1]];
      }
      return arr;
    } catch {
      return [];
    }
  }
}
