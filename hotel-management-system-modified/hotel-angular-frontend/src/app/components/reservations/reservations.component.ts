import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReservationService, Reservation } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/dashboard">🏠 Dashboard</a></li>
          <li><a routerLink="/rooms">🛏️ Rooms</a></li>
          <li><a routerLink="/reservations" class="active">📅 Reservations</a></li>
          <li><a routerLink="/complaints">📋 Complaints</a></li>
          <li *ngIf="isAdmin"><a routerLink="/admin">⚙️ Admin</a></li>
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <h1>📅 My Reservations</h1>
        <div *ngIf="successMsg" class="success">{{ successMsg }}</div>
        <div *ngIf="loading" class="loading">Loading reservations...</div>
        <div *ngIf="!loading && reservations.length === 0" class="empty">No reservations found. <a routerLink="/rooms">Book a room!</a></div>
        <table *ngIf="!loading && reservations.length > 0">
          <thead>
            <tr>
              <th>ID</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let r of reservations">
              <td>{{ r.reservationId }}</td>
              <td>Room {{ r.roomNumber }}</td>
              <td>{{ r.checkInDate }}</td>
              <td>{{ r.checkOutDate }}</td>
              <td><span class="badge" [class]="r.status?.toLowerCase()">{{ r.status }}</span></td>
              <td>
                <button class="cancel-btn" *ngIf="r.status === 'CONFIRMED'" (click)="cancel(r.reservationId!)">Cancel</button>
              </td>
            </tr>
          </tbody>
        </table>
      </main>
    </div>
  `,
  styles: [`
    .layout { display:flex; min-height:100vh; }
    .sidebar { width:220px; background:#2d3748; color:white; padding:1.5rem 0; display:flex; flex-direction:column; }
    .logo { font-size:1.2rem; font-weight:bold; padding:0 1.5rem 1.5rem; border-bottom:1px solid #4a5568; }
    ul { list-style:none; padding:0; margin:1rem 0; flex:1; }
    ul li a { display:block; padding:0.8rem 1.5rem; color:#e2e8f0; text-decoration:none; }
    ul li a:hover, ul li a.active { background:#4a5568; }
    .logout-btn { margin:0 1rem; padding:0.7rem; background:#e53e3e; color:white; border:none; border-radius:6px; cursor:pointer; }
    .content { flex:1; background:#f7fafc; padding:2rem; }
    h1 { color:#2d3748; margin-bottom:1.5rem; }
    table { width:100%; border-collapse:collapse; background:white; border-radius:12px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.08); }
    th { background:#4299e1; color:white; padding:1rem; text-align:left; }
    td { padding:0.9rem 1rem; border-bottom:1px solid #e2e8f0; color:#4a5568; }
    tr:last-child td { border-bottom:none; }
    .badge { padding:0.2rem 0.6rem; border-radius:20px; font-size:0.8rem; font-weight:600; }
    .badge.confirmed { background:#c6f6d5; color:#276749; }
    .badge.cancelled { background:#fed7d7; color:#c53030; }
    .cancel-btn { padding:0.4rem 0.8rem; background:#e53e3e; color:white; border:none; border-radius:4px; cursor:pointer; font-size:0.85rem; }
    .success { background:#c6f6d5; color:#276749; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .loading, .empty { text-align:center; color:#718096; padding:2rem; }
    a { color:#4299e1; }
  `]
})
export class ReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  loading = true;
  successMsg = '';
  isAdmin = false;

  constructor(private reservationService: ReservationService, private auth: AuthService) {}

  ngOnInit() {
    this.isAdmin = this.auth.isAdmin();
    this.reservationService.getMyReservations(this.auth.getUserId()).subscribe({
      next: (res) => { this.reservations = res; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  cancel(id: number) {
    if (!confirm('Cancel this reservation?')) return;
    this.reservationService.cancelReservation(id).subscribe({
      next: () => {
        this.successMsg = 'Reservation cancelled.';
        this.reservations = this.reservations.map(r => r.reservationId === id ? {...r, status: 'CANCELLED'} : r);
        setTimeout(() => this.successMsg = '', 3000);
      }
    });
  }

  logout() { this.auth.logout(); }
}
