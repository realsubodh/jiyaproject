import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/rooms" routerLinkActive="active">🛏️ Rooms</a></li>
          <li><a routerLink="/reservations" routerLinkActive="active">📅 My Reservations</a></li>
          <li><a routerLink="/complaints" routerLinkActive="active">📋 Complaints</a></li>
          <li *ngIf="isAdmin"><a routerLink="/admin" routerLinkActive="active">⚙️ Admin Panel</a></li>
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <div class="welcome-card">
          <h1>Welcome back! 👋</h1>
          <p>You are logged in as <strong>{{ role }}</strong></p>
          <div class="cards">
            <div class="card" routerLink="/rooms">
              <span>🛏️</span>
              <h3>Available Rooms</h3>
              <p>Browse and book rooms</p>
            </div>
            <div class="card" routerLink="/reservations">
              <span>📅</span>
              <h3>My Reservations</h3>
              <p>View your bookings</p>
            </div>
            <div class="card" routerLink="/complaints">
              <span>📋</span>
              <h3>Complaints</h3>
              <p>Raise or view complaints</p>
            </div>
            <div class="card" *ngIf="isAdmin" routerLink="/admin">
              <span>⚙️</span>
              <h3>Admin Panel</h3>
              <p>Manage hotel operations</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .layout { display:flex; min-height:100vh; }
    .sidebar { width:220px; background:#2d3748; color:white; padding:1.5rem 0; display:flex; flex-direction:column; }
    .logo { font-size:1.2rem; font-weight:bold; padding:0 1.5rem 1.5rem; border-bottom:1px solid #4a5568; }
    ul { list-style:none; padding:0; margin:1rem 0; flex:1; }
    ul li a { display:block; padding:0.8rem 1.5rem; color:#e2e8f0; text-decoration:none; transition:background 0.2s; }
    ul li a:hover, ul li a.active { background:#4a5568; }
    .logout-btn { margin:0 1rem; padding:0.7rem; background:#e53e3e; color:white; border:none; border-radius:6px; cursor:pointer; font-size:0.9rem; }
    .content { flex:1; background:#f7fafc; padding:2rem; }
    .welcome-card h1 { color:#2d3748; margin-bottom:0.5rem; }
    .welcome-card > p { color:#718096; margin-bottom:2rem; }
    .cards { display:grid; grid-template-columns:repeat(auto-fill, minmax(200px,1fr)); gap:1.5rem; }
    .card { background:white; padding:1.5rem; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,0.08); cursor:pointer; transition:transform 0.2s, box-shadow 0.2s; text-align:center; }
    .card:hover { transform:translateY(-4px); box-shadow:0 6px 20px rgba(0,0,0,0.12); }
    .card span { font-size:2.5rem; }
    .card h3 { color:#2d3748; margin:0.5rem 0 0.3rem; }
    .card p { color:#718096; font-size:0.9rem; margin:0; }
  `]
})
export class DashboardComponent implements OnInit {
  isAdmin = false;
  role = '';

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.isAdmin = this.auth.isAdmin();
    this.role = this.auth.getRole();
  }

  logout() { this.auth.logout(); }
}
