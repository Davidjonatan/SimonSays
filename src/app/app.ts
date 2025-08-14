import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from './services/user';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  protected title = 'juegosd';
  user: any = null;
  showDropdown = false;
  private meInterval: any;

  constructor(private userService: UserService, private router: Router) {
    this.user = this.userService.getUserFromStorage();
    this.userService.user$.subscribe(u => this.user = u);
  }

  logout() {
    this.userService.logout();
    this.showDropdown = false;
    this.router.navigate(['/login']);
  }

  esHome(): boolean {
    return this.router.url === '/' || this.router.url === '';
  }

  goLobby() {
    this.router.navigate(['/lobby']);
  }
  gomispartidas() {
    this.router.navigate(['/mis-partidas']);
  }

  ngOnInit() {
    this.meInterval = setInterval(() => {
      if (this.userService.getToken()) {
        this.userService.me().subscribe({
          error: () => {
            this.logout();
          }
        });
      }
    }, 3000); // cada 3 segundos
  }

  ngOnDestroy() {
    if (this.meInterval) clearInterval(this.meInterval);
  }
}
