import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  mode = signal<Mode>('login');
  error = signal('');

  name = '';
  email = '';
  password = '';

  constructor(private auth: AuthService, private router: Router) {}

  setMode(mode: Mode): void {
    this.mode.set(mode);
    this.error.set('');
  }

  fillDemo(role: 'user' | 'admin'): void {
    this.mode.set('login');
    this.email = role === 'admin' ? 'admin@financetracker.com' : 'demo@financetracker.com';
    this.password = role === 'admin' ? 'Admin@123' : 'Demo@123';
  }

  submit(): void {
    this.error.set('');

    if (this.mode() === 'register') {
      if (!this.name.trim() || !this.email.trim() || this.password.length < 6) {
        this.error.set('Please fill all fields. Password must be at least 6 characters.');
        return;
      }
      const result = this.auth.register(this.name, this.email, this.password);
      if (!result.ok) {
        this.error.set(result.message);
        return;
      }
      this.router.navigate(['/user']);
      return;
    }

    const result = this.auth.login(this.email, this.password);
    if (!result.ok) {
      this.error.set(result.message);
      return;
    }
    const role = this.auth.role();
    this.router.navigate([role === 'admin' ? '/admin' : '/user']);
  }
}
