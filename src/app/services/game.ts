import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GameService {
  private apiUrl = 'http://localhost:3333';

  constructor(private http: HttpClient) {}

  crearPartida(creador_id: number, colores: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/partidas`, { creador_id, colores });
  }

  listarPartidas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/partidas`);
  }

  cancelarPartida(partidaId: number, user_id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/partidas/${partidaId}`, { params: { user_id } });
  }

  unirseAPartida(partidaId: number, user_id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/partidas/${partidaId}/join`, { user_id });
  }

  jugarTurno(partidaId: number, user_id: number, secuencia: string[], nuevo_color: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/partidas/${partidaId}/play`, { user_id, secuencia, nuevo_color });
  }

  obtenerPartida(partidaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/partidas/${partidaId}`);
  }

  misPartidas(user_id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/mis-partidas?user_id=${user_id}`);
  }

  perderPorTiempo(partidaId: number, user_id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/partidas/${partidaId}/timeout`, { user_id });
  }
}