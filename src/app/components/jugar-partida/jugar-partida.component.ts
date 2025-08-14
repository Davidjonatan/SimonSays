import { Component, OnInit } from '@angular/core';
import { GameService } from '../../services/game';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-jugar-partida',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './jugar-partida.component.html',
  styleUrls: ['./jugar-partida.component.scss']
})
export class JugarPartidaComponent implements OnInit {
  partidaId: number | null = null;
  partida: any = null;
  colores: string[] = [];
  secuenciaActual: string[] = [];
  secuenciaInput: string[] = [];
  nuevoColor: string = '';
  mensaje = '';
  user_id: number | null = null;
  pollingInterval: any = null;
  tiempoRestante: number = 20;
  timerInterval: any = null;
  perdi: boolean = false;
  gane: boolean = false;

  colorPalette = [
    { name: 'Rojo', value: 'red', hex: '#ef4444' },
    { name: 'Azul', value: 'blue', hex: '#3b82f6' },
    // ... resto de colores ...
  ];

  getColorHex(value: string): string {
    return this.colorPalette.find(c => c.value === value)?.hex || value;
  }

  constructor(
    private gameService: GameService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const user = this.userService.getUserFromStorage();
    this.user_id = user?.id || null;
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['partidaId']) {
        this.partidaId = +params['partidaId'];
        this.cargarPartida();
      }
    });
    this.setupPolling();
  }

  cargarPartida() {
    if (!this.partidaId) return;
    this.gameService.obtenerPartida(this.partidaId).subscribe({
      next: (res) => {
        this.actualizarEstadoPartida(res.data);
      },
      error: (err) => {
        this.mensaje = 'No se pudo cargar la partida: ' + (err.error?.message || err.message);
        this.clearPolling();
        this.clearTimer();
      }
    });
  }

  iniciarTemporizador() {
    this.clearTimer();
    this.tiempoRestante = 20;
    this.timerInterval = setInterval(() => {
      this.tiempoRestante--;
      if (this.tiempoRestante <= 0) {
        this.clearTimer();
        this.mensaje = '¡Tiempo agotado! Perdiste tu turno.';
        this.perderPorTiempo();
      }
    }, 1000);
  }

  perderPorTiempo() {
    if (this.partida && this.user_id) {
      this.gameService.perderPorTiempo(this.partida.id, this.user_id).subscribe({
        next: () => {
          this.perdi = true;
          this.mensaje = 'Perdiste por tiempo. Serás redirigido al lobby.';
          this.clearPolling();
          this.clearTimer();
          setTimeout(() => this.router.navigate(['/lobby']), 3000);
        },
        error: () => {
          this.mensaje = 'Error al registrar la derrota por tiempo.';
        }
      });
    }
  }

  setupPolling() {
    this.clearPolling();
    this.pollingInterval = setInterval(() => {
      if (this.partidaId) {
        this.gameService.obtenerPartida(this.partidaId).subscribe({
          next: (res) => {
            this.actualizarEstadoPartida(res.data);
          }
        });
      }
    }, 2000);
  }

  /**
   * Centraliza la actualización de estado y lógica de temporizador/redirección.
   */
  actualizarEstadoPartida(nuevaPartida: any) {
    const estadoAnterior = this.partida?.estado;
    this.partida = nuevaPartida;
    this.colores = this.parseColores(this.partida.colores);
    this.secuenciaActual = this.parseColores(this.partida.secuencia);

    // Si la partida terminó, verifica si ganaste o perdiste
    if (this.partida.estado === 'terminado') {
      this.clearPolling();
      this.clearTimer();
      if (this.partida.ganador === this.user_id) {
        if (!this.gane) {
          this.gane = true;
          this.mensaje = '¡Ganaste la partida! Serás redirigido al lobby.';
          setTimeout(() => this.router.navigate(['/lobby']), 3000);
        }
      } else if (this.partida.ganador !== null) {
        if (!this.perdi) {
          this.perdi = true;
          this.mensaje = 'Perdiste la partida. Serás redirigido al lobby.';
          setTimeout(() => this.router.navigate(['/lobby']), 3000);
        }
      } else {
        this.mensaje = 'La partida ha terminado.';
      }
      return;
    }

    // Si es tu turno y no has perdido/ganado, inicia temporizador solo si no está corriendo
    if (this.esMiTurno() && !this.perdi && !this.gane) {
      if (!this.timerInterval) {
        this.iniciarTemporizador();
      }
    } else {
      this.clearTimer();
    }

    // Si el estado cambió de 'esperando' a 'jugando', recarga la página (opcional)
    if (estadoAnterior === 'esperando' && this.partida.estado === 'jugando') {
      window.location.reload();
    }

    // Limpia la secuencia de ingreso si no es tu turno
    if (!this.esMiTurno()) {
      this.secuenciaInput = [];
    }
  }

  clearTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  clearPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  ngOnDestroy() {
    this.clearPolling();
    this.clearTimer();
  }

  esMiTurno(): boolean {
    return this.partida && this.partida.turnoActual == this.user_id && this.partida.estado === 'jugando';
  }

  jugar() {
    if (!this.user_id) {
      this.mensaje = 'Debes iniciar sesión para jugar.';
      return;
    }
    if (!this.puedeEnviarSecuencia()) {
      this.mensaje = 'Debes repetir la secuencia y agregar un color nuevo.';
      return;
    }
    const secuenciaAnterior = this.secuenciaInput.slice(0, -1);
    const nuevoColor = this.secuenciaInput[this.secuenciaInput.length - 1];
    this.gameService.jugarTurno(this.partida.id, this.user_id, secuenciaAnterior, nuevoColor).subscribe({
      next: (res) => {
        this.mensaje = res.success ? 'Turno enviado. Espera al rival.' : res.message;
        this.cargarPartida();
        this.clearTimer();
        this.secuenciaInput = []; // <-- Limpia aquí
      },
      error: (err) => {
        this.mensaje = 'Error al jugar: ' + (err.error?.message || err.message);
      }
    });
  }

  jugarPrimerTurno() {
    if (!this.user_id) {
      this.mensaje = 'Debes iniciar sesión para jugar.';
      return;
    }
    if (!this.nuevoColor) {
      this.mensaje = 'Selecciona un color para iniciar la secuencia.';
      return;
    }
    this.gameService.jugarTurno(this.partida.id, this.user_id, [], this.nuevoColor).subscribe({
      next: (res) => {
        this.mensaje = res.success ? 'Turno enviado. Espera al rival.' : res.message;
        this.cargarPartida();
        this.clearTimer();
        this.secuenciaInput = []; // <-- Limpia aquí
      },
      error: (err) => {
        this.mensaje = 'Error al jugar: ' + (err.error?.message || err.message);
      }
    });
  }

  parseColores(colores: any): string[] {
    if (Array.isArray(colores)) return colores;
    if (typeof colores === 'string') {
      try {
        return JSON.parse(colores);
      } catch {
        return [];
      }
    }
    return [];
  }

  agregarColor(color: string) {
    if (this.secuenciaInput.length < this.secuenciaActual.length + 1) {
      this.secuenciaInput.push(color);
    }
  }

  quitarColor(index: number) {
    this.secuenciaInput.splice(index, 1);
  }

  puedeEnviarSecuencia(): boolean {
    return this.secuenciaInput.length > 0;
  }
}