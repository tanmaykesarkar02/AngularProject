import { Injectable, computed, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { AppUser, AuthSession, UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private sessionSignal = signal<AuthSession | null>(null);
  readonly session = computed(() => this.sessionSignal());
  readonly isLoggedIn = computed(() => !!this.sessionSignal());
  readonly role = computed<UserRole | null>(() => this.sessionSignal()?.role ?? null);

  constructor(private storage: StorageService) {
    const existing = this.storage.getSession<AuthSession>();
    if (existing) this.sessionSignal.set(existing);
  }

  login(email: string, password: string): { ok: true } | { ok: false; message: string } {
    const users = this.storage.getUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, message: 'Invalid email or password.' };
    }
    const session: AuthSession = {
      userId: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    };
    this.sessionSignal.set(session);
    this.storage.saveSession(session);
    return { ok: true };
  }

  register(name: string, email: string, password: string): { ok: true } | { ok: false; message: string } {
    const users = this.storage.getUsers();
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const newUser: AppUser = {
      id: `u_${Math.random().toString(36).slice(2, 10)}`,
      name: name.trim(),
      email: email.trim(),
      password,
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    this.storage.saveUsers(users);
    return this.login(email, password) as { ok: true };
  }

  logout(): void {
    this.sessionSignal.set(null);
    this.storage.clearSession();
  }

  currentUserId(): string | null {
    return this.sessionSignal()?.userId ?? null;
  }
}
