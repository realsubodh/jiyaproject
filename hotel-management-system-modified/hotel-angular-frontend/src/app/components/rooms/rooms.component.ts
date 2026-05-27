import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RoomService, Room } from '../../services/room.service';
import { ReservationService } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/dashboard">🏠 Dashboard</a></li>
          <li><a routerLink="/rooms" class="active">🛏️ Rooms</a></li>
          <li><a routerLink="/reservations">📅 Reservations</a></li>
          <li><a routerLink="/complaints">📋 Complaints</a></li>
          <li *ngIf="isAdmin"><a routerLink="/admin">⚙️ Admin</a></li>
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <h1>🛏️ Available Rooms</h1>
        <div *ngIf="successMsg" class="success">{{ successMsg }}</div>
        <div *ngIf="errorMsg" class="error">{{ errorMsg }}</div>
        <div *ngIf="loading" class="loading">Loading rooms...</div>
        <div class="rooms-grid" *ngIf="!loading">
          <div class="room-card" *ngFor="let room of rooms">
            <div class="room-header">
              <span class="room-number">Room {{ room.roomNumber }}</span>
              <span class="badge" [class.available]="room.roomStatus === 'AVAILABLE'" [class.booked]="room.roomStatus !== 'AVAILABLE'">
                {{ room.roomStatus }}
              </span>
            </div>
            <div class="room-type">{{ room.roomType }}</div>
            <div class="room-price">₹{{ room.price }}/night</div>
            <button class="book-btn" *ngIf="room.roomStatus === 'AVAILABLE'" (click)="openBooking(room)">
              Book Now
            </button>
          </div>
        </div>
        <div *ngIf="!loading && rooms.length === 0" class="empty">No rooms available right now.</div>

        <!-- Booking Modal -->
        <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Book Room {{ selectedRoom?.roomNumber }}</h3>
            <div class="form-group">
              <label>Check-in Date</label>
              <input type="date" [(ngModel)]="checkIn" [min]="today" />
            </div>
            <div class="form-group">
              <label>Check-out Date</label>
              <input type="date" [(ngModel)]="checkOut" [min]="checkIn" />
            </div>
            <div class="modal-actions">
              <button (click)="bookRoom()" [disabled]="booking">{{ booking ? 'Booking...' : 'Confirm Booking' }}</button>
              <button class="cancel" (click)="closeModal()">Cancel</button>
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
    ul li a { display:block; padding:0.8rem 1.5rem; color:#e2e8f0; text-decoration:none; }
    ul li a:hover, ul li a.active { background:#4a5568; }
    .logout-btn { margin:0 1rem; padding:0.7rem; background:#e53e3e; color:white; border:none; border-radius:6px; cursor:pointer; }
    .content { flex:1; background:#f7fafc; padding:2rem; }
    h1 { color:#2d3748; margin-bottom:1.5rem; }
    .rooms-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(220px,1fr)); gap:1.5rem; }
    .room-card { background:white; border-radius:12px; padding:1.5rem; box-shadow:0 2px 10px rgba(0,0,0,0.08); }
    .room-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem; }
    .room-number { font-weight:bold; color:#2d3748; font-size:1.1rem; }
    .badge { padding:0.2rem 0.6rem; border-radius:20px; font-size:0.8rem; font-weight:600; }
    .badge.available { background:#c6f6d5; color:#276749; }
    .badge.booked { background:#fed7d7; color:#c53030; }
    .room-type { color:#4a5568; margin-bottom:0.4rem; text-transform:capitalize; }
    .room-price { color:#4299e1; font-size:1.1rem; font-weight:600; margin-bottom:1rem; }
    .book-btn { width:100%; padding:0.6rem; background:#4299e1; color:white; border:none; border-radius:6px; cursor:pointer; }
    .book-btn:hover { background:#3182ce; }
    .success { background:#c6f6d5; color:#276749; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .error { background:#fed7d7; color:#c53030; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .loading, .empty { text-align:center; color:#718096; padding:2rem; }
    .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:1000; }
    .modal { background:white; padding:2rem; border-radius:12px; width:100%; max-width:400px; }
    .modal h3 { color:#2d3748; margin-bottom:1.5rem; }
    .form-group { margin-bottom:1rem; }
    .form-group label { display:block; margin-bottom:0.3rem; color:#4a5568; }
    .form-group input { width:100%; padding:0.7rem; border:1px solid #e2e8f0; border-radius:6px; box-sizing:border-box; }
    .modal-actions { display:flex; gap:1rem; margin-top:1.5rem; }
    .modal-actions button { flex:1; padding:0.7rem; border:none; border-radius:6px; cursor:pointer; background:#4299e1; color:white; }
    .modal-actions button.cancel { background:#e2e8f0; color:#4a5568; }
  `]
})
export class RoomsComponent implements OnInit {
  rooms: Room[] = [];
  loading = true;
  showModal = false;
  selectedRoom: Room | null = null;
  checkIn = '';
  checkOut = '';
  booking = false;
  successMsg = '';
  errorMsg = '';
  today = new Date().toISOString().split('T')[0];
  isAdmin = false;

  constructor(
    private roomService: RoomService,
    private reservationService: ReservationService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    this.isAdmin = this.auth.isAdmin();
    this.loadRooms();
  }

  loadRooms() {
    this.roomService.getAvailableRooms().subscribe({
      next: (rooms) => { this.rooms = rooms; this.loading = false; },
      error: () => { this.loading = false; this.errorMsg = 'Failed to load rooms.'; }
    });
  }

  openBooking(room: Room) {
    this.selectedRoom = room;
    this.showModal = true;
    this.checkIn = '';
    this.checkOut = '';
  }

  closeModal() { this.showModal = false; this.selectedRoom = null; }

  bookRoom() {
    if (!this.checkIn || !this.checkOut) { this.errorMsg = 'Please select check-in and check-out dates.'; return; }
    this.booking = true;
    this.reservationService.bookRoom({
      userId: this.auth.getUserId(),
      roomNumber: this.selectedRoom!.roomNumber,
      checkInDate: this.checkIn,
      checkOutDate: this.checkOut
    }).subscribe({
      next: () => {
        this.booking = false;
        this.closeModal();
        this.successMsg = 'Room booked successfully!';
        this.loadRooms();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.booking = false;
        this.errorMsg = err.error?.message || 'Booking failed.';
      }
    });
  }

  logout() { this.auth.logout(); }
}
