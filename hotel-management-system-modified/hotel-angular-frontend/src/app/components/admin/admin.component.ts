import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RoomService, Room } from '../../services/room.service';
import { ReservationService, Reservation } from '../../services/reservation.service';
import { ComplaintService, Complaint } from '../../services/complaint.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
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
          <li><a routerLink="/complaints">📋 Complaints</a></li>
          <li><a routerLink="/admin" class="active">⚙️ Admin</a></li>
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <h1>⚙️ Admin Panel</h1>
        <div *ngIf="successMsg" class="success">{{ successMsg }}</div>
        <div *ngIf="errorMsg" class="error">{{ errorMsg }}</div>

        <div class="tabs">
          <button [class.active]="activeTab==='rooms'" (click)="activeTab='rooms'">🛏️ Rooms</button>
          <button [class.active]="activeTab==='reservations'" (click)="activeTab='reservations'">📅 All Reservations</button>
          <button [class.active]="activeTab==='complaints'" (click)="activeTab='complaints'">📋 All Complaints</button>
          <button [class.active]="activeTab==='add-room'" (click)="activeTab='add-room'">➕ Add Room</button>
        </div>

        <!-- ROOMS TAB -->
        <div *ngIf="activeTab==='rooms'">
          <table>
            <thead><tr><th>Room No</th><th>Type</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              <tr *ngFor="let r of allRooms">
                <td>{{ r.roomNumber }}</td>
                <td>{{ r.roomType }}</td>
                <td>₹{{ r.price }}</td>
                <td><span class="badge" [class]="r.roomStatus === 'AVAILABLE' ? 'available' : 'booked'">{{ r.roomStatus }}</span></td>
                <td><button class="del-btn" (click)="deleteRoom(r.roomNumber)">Delete</button></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ALL RESERVATIONS TAB -->
        <div *ngIf="activeTab==='reservations'">
          <table>
            <thead><tr><th>ID</th><th>User ID</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th></tr></thead>
            <tbody>
              <tr *ngFor="let r of allReservations">
                <td>{{ r.reservationId }}</td><td>{{ r.userId }}</td><td>{{ r.roomNumber }}</td>
                <td>{{ r.checkInDate }}</td><td>{{ r.checkOutDate }}</td>
                <td><span class="badge" [class]="r.status?.toLowerCase()">{{ r.status }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ALL COMPLAINTS TAB -->
        <div *ngIf="activeTab==='complaints'">
          <table>
            <thead><tr><th>ID</th><th>User ID</th><th>Type</th><th>Room</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              <tr *ngFor="let c of allComplaints">
                <td>{{ c.complaintId }}</td><td>{{ c.userId }}</td><td>{{ c.complaintType }}</td>
                <td>{{ c.roomNumber || '-' }}</td>
                <td><span class="badge" [class]="c.status?.toLowerCase()">{{ c.status }}</span></td>
                <td>
                  <button class="resolve-btn" *ngIf="c.status === 'OPEN'" (click)="resolveComplaint(c.complaintId!)">Resolve</button>
                  <button class="del-btn" (click)="deleteComplaint(c.complaintId!)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ADD ROOM TAB -->
        <div *ngIf="activeTab==='add-room'" class="form-card">
          <h3>Add New Room</h3>
          <div class="form-row">
            <div class="form-group">
              <label>Room Number</label>
              <input type="number" [(ngModel)]="newRoom.roomNumber" placeholder="e.g. 101" />
            </div>
            <div class="form-group">
              <label>Room Type</label>
              <select [(ngModel)]="newRoom.roomType">
                <option value="SINGLE">Single</option>
                <option value="DOUBLE">Double</option>
                <option value="SUITE">Suite</option>
                <option value="DELUXE">Deluxe</option>
              </select>
            </div>
            <div class="form-group">
              <label>Price per Night (₹)</label>
              <input type="number" [(ngModel)]="newRoom.price" placeholder="e.g. 2000" />
            </div>
          </div>
          <button (click)="addRoom()" [disabled]="addingRoom">{{ addingRoom ? 'Adding...' : 'Add Room' }}</button>
        </div>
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
    .tabs { display:flex; gap:0.5rem; margin-bottom:1.5rem; flex-wrap:wrap; }
    .tabs button { padding:0.6rem 1.2rem; border:2px solid #4299e1; border-radius:6px; background:white; color:#4299e1; cursor:pointer; }
    .tabs button.active { background:#4299e1; color:white; }
    table { width:100%; border-collapse:collapse; background:white; border-radius:12px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.08); }
    th { background:#4299e1; color:white; padding:1rem; text-align:left; }
    td { padding:0.9rem 1rem; border-bottom:1px solid #e2e8f0; color:#4a5568; }
    .badge { padding:0.2rem 0.6rem; border-radius:20px; font-size:0.8rem; font-weight:600; }
    .badge.available, .badge.confirmed { background:#c6f6d5; color:#276749; }
    .badge.booked, .badge.cancelled { background:#fed7d7; color:#c53030; }
    .badge.open { background:#fefcbf; color:#744210; }
    .badge.resolved { background:#c6f6d5; color:#276749; }
    .del-btn { padding:0.3rem 0.7rem; background:#e53e3e; color:white; border:none; border-radius:4px; cursor:pointer; margin-left:0.3rem; }
    .resolve-btn { padding:0.3rem 0.7rem; background:#48bb78; color:white; border:none; border-radius:4px; cursor:pointer; }
    .form-card { background:white; padding:1.5rem; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,0.08); }
    .form-card h3 { color:#2d3748; margin-bottom:1rem; }
    .form-row { display:grid; grid-template-columns:repeat(auto-fill, minmax(200px,1fr)); gap:1rem; margin-bottom:1rem; }
    .form-group label { display:block; margin-bottom:0.3rem; color:#4a5568; }
    .form-group input, .form-group select { width:100%; padding:0.7rem; border:1px solid #e2e8f0; border-radius:6px; box-sizing:border-box; }
    button { padding:0.7rem 1.5rem; background:#4299e1; color:white; border:none; border-radius:6px; cursor:pointer; }
    button:disabled { background:#a0aec0; cursor:not-allowed; }
    .success { background:#c6f6d5; color:#276749; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .error { background:#fed7d7; color:#c53030; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
  `]
})
export class AdminComponent implements OnInit {
  activeTab = 'rooms';
  allRooms: Room[] = [];
  allReservations: Reservation[] = [];
  allComplaints: Complaint[] = [];
  newRoom: Partial<Room> = { roomType: 'SINGLE' };
  addingRoom = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private roomService: RoomService,
    private reservationService: ReservationService,
    private complaintService: ComplaintService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    this.roomService.getAllRooms().subscribe(r => this.allRooms = r);
    this.reservationService.getAllReservations().subscribe(r => this.allReservations = r);
    this.complaintService.getAllComplaints().subscribe(c => this.allComplaints = c);
  }

  deleteRoom(roomNumber: number) {
    if (!confirm('Delete room ' + roomNumber + '?')) return;
    this.roomService.deleteRoom(roomNumber).subscribe({
      next: () => { this.allRooms = this.allRooms.filter(r => r.roomNumber !== roomNumber); this.successMsg = 'Room deleted.'; }
    });
  }

  addRoom() {
    this.addingRoom = true;
    this.roomService.addRoom(this.newRoom as Room).subscribe({
      next: (r) => {
        this.addingRoom = false;
        this.allRooms.push(r);
        this.successMsg = 'Room added successfully!';
        this.newRoom = { roomType: 'SINGLE' };
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => { this.addingRoom = false; this.errorMsg = err.error?.message || 'Failed to add room.'; }
    });
  }

  resolveComplaint(id: number) {
    this.complaintService.updateComplaintStatus(id, 'RESOLVED').subscribe({
      next: () => {
        this.allComplaints = this.allComplaints.map(c => c.complaintId === id ? {...c, status: 'RESOLVED'} : c);
        this.successMsg = 'Complaint resolved.';
        setTimeout(() => this.successMsg = '', 3000);
      }
    });
  }

  deleteComplaint(id: number) {
    if (!confirm('Delete complaint ' + id + '?')) return;
    this.complaintService.deleteComplaint(id).subscribe({
      next: () => { this.allComplaints = this.allComplaints.filter(c => c.complaintId !== id); this.successMsg = 'Complaint deleted.'; }
    });
  }

  logout() { this.auth.logout(); }
}
