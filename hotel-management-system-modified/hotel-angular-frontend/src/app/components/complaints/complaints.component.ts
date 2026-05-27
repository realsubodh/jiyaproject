import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ComplaintService, Complaint } from '../../services/complaint.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-complaints',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/dashboard">🏠 Dashboard</a></li>
          <li><a routerLink="/rooms">🛏️ Rooms</a></li>
          <li><a routerLink="/reservations">📅 Reservations</a></li>
          <li><a routerLink="/complaints" class="active">📋 Complaints</a></li>
          <li *ngIf="isAdmin"><a routerLink="/admin">⚙️ Admin</a></li>
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <h1>📋 My Complaints</h1>
        <div *ngIf="successMsg" class="success">{{ successMsg }}</div>
        <div *ngIf="errorMsg" class="error">{{ errorMsg }}</div>

        <div class="raise-form">
          <h3>Raise a Complaint</h3>
          <div class="form-row">
            <div class="form-group">
              <label>Complaint Type</label>
              <select [(ngModel)]="newComplaint.complaintType">
                <option value="">Select type</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="HOUSEKEEPING">Housekeeping</option>
                <option value="FOOD">Food</option>
                <option value="NOISE">Noise</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Room Number (optional)</label>
              <input type="number" [(ngModel)]="newComplaint.roomNumber" placeholder="Room number" />
            </div>
            <div class="form-group">
              <label>Contact Number</label>
              <input type="text" [(ngModel)]="newComplaint.contactNumber" placeholder="10-digit mobile" />
            </div>
          </div>
          <button (click)="raise()" [disabled]="raising">{{ raising ? 'Submitting...' : 'Submit Complaint' }}</button>
        </div>

        <div *ngIf="loading" class="loading">Loading...</div>
        <div *ngIf="!loading && complaints.length === 0" class="empty">No complaints raised yet.</div>
        <table *ngIf="!loading && complaints.length > 0">
          <thead>
            <tr><th>ID</th><th>Type</th><th>Room</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of complaints">
              <td>{{ c.complaintId }}</td>
              <td>{{ c.complaintType }}</td>
              <td>{{ c.roomNumber || '-' }}</td>
              <td><span class="badge" [class]="c.status?.toLowerCase()">{{ c.status }}</span></td>
              <td>{{ c.createdAt | date:'short' }}</td>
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
    .raise-form { background:white; padding:1.5rem; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,0.08); margin-bottom:2rem; }
    .raise-form h3 { color:#2d3748; margin-bottom:1rem; }
    .form-row { display:grid; grid-template-columns:repeat(auto-fill, minmax(200px,1fr)); gap:1rem; margin-bottom:1rem; }
    .form-group label { display:block; margin-bottom:0.3rem; color:#4a5568; }
    .form-group input, .form-group select { width:100%; padding:0.7rem; border:1px solid #e2e8f0; border-radius:6px; box-sizing:border-box; }
    button { padding:0.7rem 1.5rem; background:#4299e1; color:white; border:none; border-radius:6px; cursor:pointer; }
    button:disabled { background:#a0aec0; cursor:not-allowed; }
    table { width:100%; border-collapse:collapse; background:white; border-radius:12px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.08); }
    th { background:#4299e1; color:white; padding:1rem; text-align:left; }
    td { padding:0.9rem 1rem; border-bottom:1px solid #e2e8f0; color:#4a5568; }
    .badge { padding:0.2rem 0.6rem; border-radius:20px; font-size:0.8rem; font-weight:600; }
    .badge.open { background:#fefcbf; color:#744210; }
    .badge.resolved { background:#c6f6d5; color:#276749; }
    .success { background:#c6f6d5; color:#276749; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .error { background:#fed7d7; color:#c53030; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .loading, .empty { text-align:center; color:#718096; padding:2rem; }
  `]
})
export class ComplaintsComponent implements OnInit {
  complaints: Complaint[] = [];
  loading = true;
  raising = false;
  successMsg = '';
  errorMsg = '';
  isAdmin = false;
  newComplaint: Partial<Complaint> = { complaintType: '', contactNumber: '' };

  constructor(private complaintService: ComplaintService, private auth: AuthService) {}

  ngOnInit() {
    this.isAdmin = this.auth.isAdmin();
    this.load();
  }

  load() {
    this.complaintService.getMyComplaints(this.auth.getUserId()).subscribe({
      next: (c) => { this.complaints = c; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  raise() {
    if (!this.newComplaint.complaintType || !this.newComplaint.contactNumber) {
      this.errorMsg = 'Please fill all required fields.'; return;
    }
    this.raising = true;
    this.complaintService.raiseComplaint({
      userId: this.auth.getUserId(),
      complaintType: this.newComplaint.complaintType!,
      contactNumber: this.newComplaint.contactNumber!,
      roomNumber: this.newComplaint.roomNumber
    }).subscribe({
      next: () => {
        this.raising = false;
        this.successMsg = 'Complaint raised successfully!';
        this.newComplaint = { complaintType: '', contactNumber: '' };
        this.load();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => { this.raising = false; this.errorMsg = err.error?.message || 'Failed to raise complaint.'; }
    });
  }

  logout() { this.auth.logout(); }
}
