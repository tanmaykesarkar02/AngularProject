import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface SidebarLink {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">₹</span>
        <span class="brand-text">FinTrack</span>
      </div>
      <nav>
        <a
          *ngFor="let link of links"
          [routerLink]="link.path"
          routerLinkActive="active"
          class="nav-link"
        >
          <span class="nav-icon">{{ link.icon }}</span>
          <span>{{ link.label }}</span>
        </a>
      </nav>
      <div class="sidebar-footer">
        <ng-content></ng-content>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 230px;
      min-height: 100vh;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 20px 14px;
      flex-shrink: 0;
    }
    .brand { display: flex; align-items: center; gap: 10px; padding: 0 10px 24px; }
    .brand-mark {
      width: 34px; height: 34px; border-radius: 10px; background: var(--primary);
      display: flex; align-items: center; justify-content: center; font-weight: 800;
    }
    .brand-text { font-weight: 800; font-size: 17px; letter-spacing: -0.02em; }
    nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .nav-link {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px; border-radius: var(--radius-sm);
      color: var(--text-muted); font-size: 14px; font-weight: 500;
    }
    .nav-link:hover { background: var(--surface-2); color: var(--text); }
    .nav-link.active { background: rgba(108,92,231,0.15); color: var(--primary); font-weight: 700; }
    .nav-icon { font-size: 16px; width: 20px; text-align: center; }
    .sidebar-footer { border-top: 1px solid var(--border); padding-top: 14px; }
  `],
})
export class SidebarComponent {
  @Input() links: SidebarLink[] = [];
}
