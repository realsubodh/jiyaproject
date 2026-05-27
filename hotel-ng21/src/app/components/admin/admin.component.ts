import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RoomService, Room } from '../../services/room.service';
import { ReservationService, Reservation } from '../../services/reservation.service';
import { ComplaintService, Complaint } from '../../services/complaint.service';
import { BillingService, Bill } from '../../services/billing.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/admin" class="active">⚙️ Admin Panel</a></li>
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <h1>⚙️ Admin Panel</h1>
        @if (successMsg()) {
          <div class="success">{{ successMsg() }}</div>
        }
        @if (errorMsg()) {
          <div class="error">{{ errorMsg() }}</div>
        }

        <div class="tabs">
          <button [class.active]="activeTab() === 'rooms'" (click)="activeTab.set('rooms')">🛏️ Rooms</button>
          <button [class.active]="activeTab() === 'reservations'" (click)="activeTab.set('reservations')">📅 All Reservations</button>
          <button [class.active]="activeTab() === 'billing'" (click)="loadAllBills(); activeTab.set('billing')">🧾 Billing</button>
          <button [class.active]="activeTab() === 'complaints'" (click)="activeTab.set('complaints')">📋 All Complaints</button>
          <button [class.active]="activeTab() === 'add-room'" (click)="activeTab.set('add-room')">➕ Add Room</button>
          <button [class.active]="activeTab() === 'book-offline'" (click)="loadOfflineBookingData(); activeTab.set('book-offline')">📅 Offline Booking</button>
        </div>

        <!-- ROOMS TAB -->
        @if (activeTab() === 'rooms') {
          <table>
            <thead><tr><th>Room No</th><th>Type</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (r of allRooms(); track r.roomNumber) {
                <tr>
                  <td>{{ r.roomNumber }}</td>
                  <td>{{ r.roomType }}</td>
                  <td>₹{{ r.price }}</td>
                  <td><span class="badge" [class]="r.roomStatus === 'AVAILABLE' ? 'available' : 'booked'">{{ r.roomStatus }}</span></td>
                  <td><button class="del-btn" (click)="deleteRoom(r.roomNumber)">Delete</button></td>
                </tr>
              }
            </tbody>
          </table>
        }

        <!-- ALL RESERVATIONS TAB -->
        @if (activeTab() === 'reservations') {
          <table>
            <thead><tr><th>ID</th><th>User ID</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (r of allReservations(); track r.reservationId) {
                <tr>
                  <td>{{ r.reservationId }}</td><td>{{ r.userId }}</td><td>{{ r.roomNumber }}</td>
                  <td>{{ r.checkInDate }}</td><td>{{ r.checkOutDate }}</td>
                  <td><span class="badge" [class]="r.status?.toLowerCase()">{{ r.status }}</span></td>
                  <td>
                    @if (r.status === 'PENDING') {
                      <button class="resolve-btn" (click)="approveReservation(r.reservationId!, r)">Approve</button>
                      <button class="del-btn" (click)="rejectReservation(r.reservationId!, r)">Reject</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }

        <!-- BILLING TAB -->
        @if (activeTab() === 'billing') {
          <table>
            <thead><tr><th>Bill ID</th><th>Reservation ID</th><th>Total Amount</th><th>Additional</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (b of allBills(); track b.billId) {
                <tr>
                  <td>#{{ b.billId }}</td>
                  <td>#{{ b.reservationId }}</td>
                  <td>₹{{ b.totalAmount }}</td>
                  <td>₹{{ b.additionalCharges ?? 0 }}</td>
                  <td><span class="badge" [class]="b.paymentStatus?.toLowerCase()">{{ b.paymentStatus }}</span></td>
                  <td>
                    @if (b.paymentStatus === 'PENDING') {
                      <button class="resolve-btn" (click)="markBillPaid(b.billId!)">✅ Mark Paid</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }

        <!-- ALL COMPLAINTS TAB -->
        @if (activeTab() === 'complaints') {
          <table>
            <thead><tr><th>ID</th><th>User ID</th><th>Type</th><th>Room</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (c of allComplaints(); track c.complaintId) {
                <tr>
                  <td>{{ c.complaintId }}</td><td>{{ c.userId }}</td><td>{{ c.complaintType }}</td>
                  <td>{{ c.roomNumber ?? '-' }}</td>
                  <td><span class="badge" [class]="c.status?.toLowerCase()">{{ c.status }}</span></td>
                  <td>
                    @if (c.status === 'OPEN') {
                      <button class="resolve-btn" (click)="resolveComplaint(c.complaintId!)">Resolve</button>
                    }
                    <button class="del-btn" (click)="deleteComplaint(c.complaintId!)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }

        <!-- ADD ROOM TAB -->
        @if (activeTab() === 'add-room') {
          <div class="form-card">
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
            <button (click)="addRoom()" [disabled]="addingRoom()">
              {{ addingRoom() ? 'Adding...' : 'Add Room' }}
            </button>
          </div>
        }

        <!-- OFFLINE BOOKING TAB -->
        @if (activeTab() === 'book-offline') {
          <div class="form-card">
            <h3>Offline Room Booking</h3>
            <div class="form-row">
              <div class="form-group">
                <label>Customer</label>
                <select [(ngModel)]="offlineBooking.userId">
                  <option value="undefined" disabled selected>Select Customer</option>
                  @for (u of customerUsers(); track u.userId) {
                    <option [value]="u.userId">{{ u.fullName }} ({{ u.email }})</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Room</label>
                <select [(ngModel)]="offlineBooking.roomNumber">
                  <option value="undefined" disabled selected>Select Available Room</option>
                  @for (r of availableRooms(); track r.roomNumber) {
                    <option [value]="r.roomNumber">Room {{ r.roomNumber }} (₹{{ r.price }}/night - {{ r.roomType }})</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Check-in Date</label>
                <input type="date" [(ngModel)]="offlineBooking.checkInDate" [min]="today" />
              </div>
              <div class="form-group">
                <label>Check-out Date</label>
                <input type="date" [(ngModel)]="offlineBooking.checkOutDate" [min]="offlineBooking.checkInDate || today" />
              </div>
            </div>
            <button (click)="bookOffline()" [disabled]="bookingOffline()">
              {{ bookingOffline() ? 'Booking...' : 'Book Room (Confirmed)' }}
            </button>
          </div>
        }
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
    .badge.available, .badge.confirmed, .badge.approved { background:#c6f6d5; color:#276749; }
    .badge.booked, .badge.cancelled { background:#fed7d7; color:#c53030; }
    .badge.open { background:#fefcbf; color:#744210; }
    .badge.resolved { background:#c6f6d5; color:#276749; }
    .badge.paid { background:#c6f6d5; color:#276749; }
    .badge.pending { background:#fef3c7; color:#92400e; }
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
  private roomService = inject(RoomService);
  private reservationService = inject(ReservationService);
  private complaintService = inject(ComplaintService);
  private billingService = inject(BillingService);
  private auth = inject(AuthService);

  activeTab = signal('rooms');
  allRooms = signal<Room[]>([]);
  allReservations = signal<Reservation[]>([]);
  allComplaints = signal<Complaint[]>([]);
  allBills = signal<Bill[]>([]);
  newRoom: Partial<Room> = { roomType: 'SINGLE' };
  addingRoom = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  // Offline booking variables
  customerUsers = signal<any[]>([]);
  availableRooms = signal<Room[]>([]);
  offlineBooking: Partial<Reservation> = { userId: undefined, roomNumber: undefined, checkInDate: '', checkOutDate: '', status: 'APPROVED' };
  bookingOffline = signal(false);
  today = new Date().toISOString().split('T')[0];

  ngOnInit(): void {
    this.roomService.getAllRooms().subscribe(r => this.allRooms.set(r));
    this.reservationService.getAllReservations().subscribe(r => this.allReservations.set(r));
    this.complaintService.getAllComplaints().subscribe(c => this.allComplaints.set(c));
  }

  loadAllBills(): void {
    this.billingService.getAllBills().subscribe(b => this.allBills.set(b));
  }

  markBillPaid(billId: number): void {
    this.billingService.updatePaymentStatus(billId, 'PAID').subscribe({
      next: () => {
        this.allBills.update(list =>
          list.map(b => b.billId === billId ? { ...b, paymentStatus: 'PAID' } : b)
        );
        this.successMsg.set('Bill paid mark ho gaya.');
        setTimeout(() => this.successMsg.set(''), 3000);
      }
    });
  }

  deleteRoom(roomNumber: number): void {
    if (!confirm(`Delete room ${roomNumber}?`)) return;
    this.roomService.deleteRoom(roomNumber).subscribe({
      next: () => {
        this.allRooms.update(list => list.filter(r => r.roomNumber !== roomNumber));
        this.successMsg.set('Room deleted.');
        setTimeout(() => this.successMsg.set(''), 3000);
      }
    });
  }

  addRoom(): void {
    this.addingRoom.set(true);
    this.roomService.addRoom(this.newRoom as Room).subscribe({
      next: (r) => {
        this.addingRoom.set(false);
        this.allRooms.update(list => [...list, r]);
        this.successMsg.set('Room added successfully!');
        this.newRoom = { roomType: 'SINGLE' };
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (err) => {
        this.addingRoom.set(false);
        this.errorMsg.set(err.error?.message ?? 'Failed to add room.');
      }
    });
  }

  resolveComplaint(id: number): void {
    this.complaintService.updateComplaintStatus(id, 'RESOLVED').subscribe({
      next: () => {
        this.allComplaints.update(list =>
          list.map(c => c.complaintId === id ? { ...c, status: 'RESOLVED' } : c)
        );
        this.successMsg.set('Complaint resolved.');
        setTimeout(() => this.successMsg.set(''), 3000);
      }
    });
  }

  deleteComplaint(id: number): void {
    if (!confirm(`Delete complaint ${id}?`)) return;
    this.complaintService.deleteComplaint(id).subscribe({
      next: () => {
        this.allComplaints.update(list => list.filter(c => c.complaintId !== id));
        this.successMsg.set('Complaint deleted.');
        setTimeout(() => this.successMsg.set(''), 3000);
      }
    });
  }

  approveReservation(id: number, reservation: Reservation): void {
    const updated = { ...reservation, status: 'APPROVED' };
    this.reservationService.updateReservation(id, updated).subscribe({
      next: () => {
        this.allReservations.update(list =>
          list.map(r => r.reservationId === id ? { ...r, status: 'APPROVED' } : r)
        );
        this.successMsg.set('Reservation approved.');
        this.roomService.getAllRooms().subscribe(rooms => this.allRooms.set(rooms));
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message ?? 'Failed to approve reservation.');
        setTimeout(() => this.errorMsg.set(''), 3000);
      }
    });
  }

  rejectReservation(id: number, reservation: Reservation): void {
    const updated = { ...reservation, status: 'REJECTED' };
    this.reservationService.updateReservation(id, updated).subscribe({
      next: () => {
        this.allReservations.update(list =>
          list.map(r => r.reservationId === id ? { ...r, status: 'REJECTED' } : r)
        );
        this.successMsg.set('Reservation rejected.');
        this.roomService.getAllRooms().subscribe(rooms => this.allRooms.set(rooms));
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message ?? 'Failed to reject reservation.');
        setTimeout(() => this.errorMsg.set(''), 3000);
      }
    });
  }

  loadOfflineBookingData(): void {
    this.auth.getAllUsers().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.customerUsers.set(response.data.filter(u => u.role === 'CUSTOMER'));
        }
      },
      error: (err) => {
        this.errorMsg.set('Failed to load customers.');
        setTimeout(() => this.errorMsg.set(''), 3000);
      }
    });

    this.roomService.getAvailableRooms().subscribe({
      next: (rooms) => {
        this.availableRooms.set(rooms);
      },
      error: (err) => {
        this.errorMsg.set('Failed to load available rooms.');
        setTimeout(() => this.errorMsg.set(''), 3000);
      }
    });
  }

  bookOffline(): void {
    if (!this.offlineBooking.userId || this.offlineBooking.userId.toString() === 'undefined' ||
        !this.offlineBooking.roomNumber || this.offlineBooking.roomNumber.toString() === 'undefined' ||
        !this.offlineBooking.checkInDate || !this.offlineBooking.checkOutDate) {
      this.errorMsg.set('Please fill out all fields.');
      setTimeout(() => this.errorMsg.set(''), 3000);
      return;
    }
    this.bookingOffline.set(true);

    const resPayload: Reservation = {
      userId: Number(this.offlineBooking.userId),
      roomNumber: Number(this.offlineBooking.roomNumber),
      checkInDate: this.offlineBooking.checkInDate,
      checkOutDate: this.offlineBooking.checkOutDate,
      status: 'APPROVED'
    };

    this.reservationService.bookRoom(resPayload).subscribe({
      next: () => {
        this.bookingOffline.set(false);
        this.successMsg.set('Room booked successfully (APPROVED)!');
        this.offlineBooking = { userId: undefined, roomNumber: undefined, checkInDate: '', checkOutDate: '', status: 'APPROVED' };
        this.reservationService.getAllReservations().subscribe(r => this.allReservations.set(r));
        this.roomService.getAllRooms().subscribe(r => this.allRooms.set(r));
        this.loadOfflineBookingData();
        setTimeout(() => this.successMsg.set(''), 3000);
      },
      error: (err) => {
        this.bookingOffline.set(false);
        this.errorMsg.set(err.error?.message ?? 'Booking failed.');
        setTimeout(() => this.errorMsg.set(''), 3000);
      }
    });
  }

  logout(): void { this.auth.logout(); }
}
