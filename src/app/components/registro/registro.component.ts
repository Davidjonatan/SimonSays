import { Component } from '@angular/core';
import { UserService } from '../../services/user';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registro',
    imports: [FormsModule, CommonModule],
  standalone: true,
  templateUrl: './registro.component.html',
  styleUrls: ['./registro.component.scss']
})
export class RegistroComponent {
  name = '';
  email = '';
  password = '';
  mensaje = '';

  constructor(private userService: UserService, private router: Router) {}

  registrar() {
    this.userService.register(this.name, this.email, this.password).subscribe({
      next: (res) => {
        if (res.success && res.data?.user && res.data?.token) {
          this.userService.setUser(res.data.user, res.data.token);
          this.mensaje = '¡Bienvenido, ' + res.data.user.name + '!';
          setTimeout(() => this.router.navigate(['/lobby']), 900);
        } else {
          this.mensaje = res.message || 'No se pudo completar el registro.';
        }
      },
      error: (err) => {
        this.mensaje = err.error?.message || 'No se pudo completar el registro.';
      }
    });
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}
