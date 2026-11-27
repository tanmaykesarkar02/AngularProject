import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'user',
    canActivate: [authGuard, roleGuard('user')],
    loadComponent: () =>
      import('./features/user/user-layout/user-layout.component').then((m) => m.UserLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/user/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./features/user/transactions/transactions.component').then((m) => m.TransactionsComponent),
      },
      {
        path: 'budget',
        loadComponent: () =>
          import('./features/user/budget/budget.component').then((m) => m.BudgetComponent),
      },
      {
        path: 'goals',
        loadComponent: () =>
          import('./features/user/goals/goals.component').then((m) => m.GoalsComponent),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/user/reports/reports.component').then((m) => m.ReportsComponent),
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('admin')],
    loadComponent: () =>
      import('./features/admin/admin-layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/user-management/user-management.component').then(
            (m) => m.UserManagementComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
