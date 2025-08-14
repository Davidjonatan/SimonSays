import { Component } from '@angular/core';
import { GameService } from '../../services/game';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-crear-partida',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './crear-partida.component.html',
  styleUrls: ['./crear-partida.component.scss'],
})
export class CrearPartidaComponent {
  cantidadColores = 2;
  coloresSeleccionados: string[] = [];
  mensaje = '';

  coloresPersonalizados: { id: string; hex: string }[] = [];
  colorActual = '#6366f1'; // Azul-morado por defecto

  constructor(private gameService: GameService, private router: Router) {}

  agregarColor() {
    if (this.coloresPersonalizados.length < this.cantidadColores) {
      const colorExiste = this.coloresPersonalizados.some(
        (c) => c.hex.toLowerCase() === this.colorActual.toLowerCase()
      );
      if (!colorExiste) {
        const colorId = `color${this.coloresPersonalizados.length + 1}`;
        this.coloresPersonalizados.push({
          id: colorId,
          hex: this.colorActual,
        });
      }
    }
  }

  eliminarColor(index: number) {
    this.coloresPersonalizados.splice(index, 1);
  }

  crearPartida() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const creador_id = user.id;
    const coloresParaBackend = this.coloresPersonalizados.map((color) => color.hex);

    this.gameService.crearPartida(creador_id, coloresParaBackend).subscribe({
      next: (res) => {
        if (res && res.data && res.data.partida && res.data.partida.id) {
          const partidaId = res.data.partida.id;
          this.router.navigate(['/jugar'], { queryParams: { partidaId } });
        } else {
          this.mensaje = 'Partida creada, pero no se pudo obtener el ID.';
        }
        this.coloresPersonalizados = [];
      },
      error: (err) => {
        this.mensaje = 'Error al crear la partida: ' + (err.error?.message || err.message);
      },
    });
  }
}
