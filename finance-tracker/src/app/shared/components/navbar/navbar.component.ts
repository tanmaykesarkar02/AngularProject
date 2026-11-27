import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="navbar">
      <div>
        <h1>{{ title }}</h1>
        <p class="subtitle" *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <div class="user-chip">
        <div class="avatar">{{ initials }}</div>
        <div class="user-info">
          <span class="user-name">{{ name }}</span>
          <span class="user-role">{{ role }}</span>
        </div>
        <button class="btn btn-ghost" (click)="logout.emit()">Log out</button>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 22px 32px; border-bottom: 1px solid var(--border);
    }
    h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
    .subtitle { margin: 2px 0 0; color: var(--text-muted); font-size: 13px; }
    .user-chip { display: flex; align-items: center; gap: 12px; }
    .avatar {
      width: 38px; height: 38px; border-radius: 50%; background: var(--primary);
      display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px;
    }
    .user-info { display: flex; flex-direction: column; line-height: 1.25; }
    .user-name { font-size: 14px; font-weight: 600; }
    .user-role { font-size: 11px; color: var(--text-muted); text-transform: capitalize; }
  `],
})
export class NavbarComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() name = '';
  @Input() role = '';
  @Output() logout = new EventEmitter<void>();

  get initials(): string {
    return this.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
