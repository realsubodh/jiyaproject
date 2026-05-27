import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent) },
  { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [AuthGuard] },
  { path: 'rooms', loadComponent: () => import('./components/rooms/rooms.component').then(m => m.RoomsComponent), canActivate: [AuthGuard] },
  { path: 'reservations', loadComponent: () => import('./components/reservations/reservations.component').then(m => m.ReservationsComponent), canActivate: [AuthGuard] },
  { path: 'complaints', loadComponent: () => import('./components/complaints/complaints.component').then(m => m.ComplaintsComponent), canActivate: [AuthGuard] },
  { path: 'admin', loadComponent: () => import('./components/admin/admin.component').then(m => m.AdminComponent), canActivate: [AuthGuard, AdminGuard] },
  { path: '**', redirectTo: '/login' }
];
