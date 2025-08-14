import { inject } from '@angular/core';
import { UserService } from '../services/user';
import { Router } from '@angular/router';

export const authGuard = () => {
  const userService = inject(UserService);
  const router = inject(Router);

  if (userService.checkTokenValidity()) {
    return true;
  } else {
    router.navigate(['/login']);
    return false;
  }
}; 