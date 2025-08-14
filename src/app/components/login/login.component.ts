import { Component } from '@angular/core';
import { UserService } from '../../services/user';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email = '';
  password = '';
  mensaje = '';

  constructor(private userService: UserService, private router: Router) {}

  login() {
    this.userService.login(this.email, this.password).subscribe({
      next: (res) => {
        if (res.success && res.data?.user && res.data?.token) {
          this.userService.setUser(res.data.user, res.data.token);
          this.mensaje = '¡Bienvenido, ' + res.data.user.name + '!';
          setTimeout(() => this.router.navigate(['/lobby']), 800);
        } else {
          this.mensaje = res.message || 'Error en el login.';
        }
      },
      error: (err) => {
        this.mensaje = err.error?.message || 'Error en el login.';
      }
    });
  }

  irRegistro() {
    this.router.navigate(['/registro']);
  }
}
