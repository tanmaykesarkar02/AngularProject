import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { SidebarComponent, SidebarLink } from '../../../shared/components/sidebar/sidebar.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, NavbarComponent],
  template: `
    <div class="layout">
      <app-sidebar [links]="links"></app-sidebar>
      <div class="content">
        <app-navbar
          title="Admin Console"
          subtitle="Platform-wide overview"
          [name]="auth.session()?.name ?? ''"
          role="admin"
          (logout)="logout()"
        ></app-navbar>
        <main class="scrollbar">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .content { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    main { padding: 28px 32px; overflow-y: auto; flex: 1; }
  `],
})
export class AdminLayoutComponent {
  links: SidebarLink[] = [
    { path: '/admin/dashboard', label: 'Overview', icon: '🏠' },
    { path: '/admin/users', label: 'Users', icon: '👥' },
  ];

  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
