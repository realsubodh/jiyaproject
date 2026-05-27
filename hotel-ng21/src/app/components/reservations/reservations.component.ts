import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ReservationService, Reservation } from '../../services/reservation.service';
import { BillingService } from '../../services/billing.service';
import { RoomService } from '../../services/room.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/dashboard">🏠 Dashboard</a></li>
          <li><a routerLink="/rooms">🛏️ Rooms</a></li>
          <li><a routerLink="/reservations" class="active">📅 Reservations</a></li>
          <li><a routerLink="/billing">🧾 Billing</a></li>
          <li><a routerLink="/complaints">📋 Complaints</a></li>
          @if (isAdmin()) {
            <li><a routerLink="/admin">⚙️ Admin</a></li>
          }
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>
      <main class="content">
        <h1>📅 My Reservations</h1>
        @if (successMsg()) {
          <div class="success">{{ successMsg() }}</div>
        }
        @if (errorMsg()) {
          <div class="error">{{ errorMsg() }}</div>
        }
        @if (loading()) {
          <div class="loading">Loading reservations...</div>
        } @else if (reservations().length === 0) {
          <div class="empty">No reservations found. <a routerLink="/rooms">Book a room!</a></div>
        } @else {
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (r of reservations(); track r.reservationId) {
                <tr>
                  <td>{{ r.reservationId }}</td>
                  <td>Room {{ r.roomNumber }}</td>
                  <td>{{ r.checkInDate }}</td>
                  <td>{{ r.checkOutDate }}</td>
                  <td><span class="badge" [class]="r.status?.toLowerCase()">{{ r.status }}</span></td>
                  <td class="actions">
                    @if (r.status === 'PENDING') {
                      <span class="waiting-approval">⏳ Waiting for admin approval</span>
                      <button class="cancel-btn" (click)="cancel(r.reservationId!)">❌ Cancel</button>
                    }
                    @if (r.status === 'APPROVED') {
                      <button class="checkout-btn" (click)="checkIn(r)" [disabled]="checkingOut() === r.reservationId">
                        🔑 Check In
                      </button>
                      <button class="cancel-btn" (click)="cancel(r.reservationId!)">❌ Cancel</button>
                    }
                    @if (r.status === 'CHECKED_IN') {
                      @if (billStatusMap()[r.reservationId!] === 'PAID') {
                        <button class="checkout-btn" (click)="checkout(r)" [disabled]="checkingOut() === r.reservationId">
                          ✅ Checkout
                        </button>
                      } @else {
                        <button class="checkout-btn" style="background: linear-gradient(135deg, #667eea, #764ba2);" (click)="payReservationBill(r.reservationId!)" [disabled]="checkingOut() === r.reservationId">
                          💳 Pay Bill
                        </button>
                      }
                    }
                    @if (r.status === 'CHECKED_OUT') {
                      <a routerLink="/billing" class="bill-link">🧾 View Bill</a>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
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
    table { width:100%; border-collapse:collapse; background:white; border-radius:12px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.08); }
    th { background:#4299e1; color:white; padding:1rem; text-align:left; }
    td { padding:0.9rem 1rem; border-bottom:1px solid #e2e8f0; color:#4a5568; }
    tr:last-child td { border-bottom:none; }
    .badge { padding:0.2rem 0.6rem; border-radius:20px; font-size:0.8rem; font-weight:600; }
    .badge.confirmed, .badge.approved { background:#c6f6d5; color:#276749; }
    .badge.cancelled, .badge.rejected { background:#fed7d7; color:#c53030; }
    .badge.checked_out { background:#bee3f8; color:#2b6cb0; }
    .badge.pending { background:#fef3c7; color:#92400e; }
    .badge.checked_in { background:#e9d8fd; color:#553c9a; }
    .waiting-approval { color: #dd6b20; font-size: 0.85rem; font-weight: 500; align-self: center; }
    .actions { display:flex; gap:0.5rem; flex-wrap:wrap; }
    .cancel-btn { padding:0.35rem 0.7rem; background:#e53e3e; color:white; border:none; border-radius:4px; cursor:pointer; font-size:0.8rem; }
    .checkout-btn { padding:0.35rem 0.7rem; background:#48bb78; color:white; border:none; border-radius:4px; cursor:pointer; font-size:0.8rem; white-space:nowrap; }
    .checkout-btn:disabled { background:#a0aec0; cursor:not-allowed; }
    .bill-link { padding:0.35rem 0.7rem; background:#4299e1; color:white; border-radius:4px; font-size:0.8rem; text-decoration:none; }
    .success { background:#c6f6d5; color:#276749; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .error { background:#fed7d7; color:#c53030; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .loading, .empty { text-align:center; color:#718096; padding:2rem; }
    a { color:#4299e1; }
  `]
})
export class ReservationsComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private billingService = inject(BillingService);
  private roomService = inject(RoomService);
  private auth = inject(AuthService);

  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  successMsg = signal('');
  errorMsg = signal('');
  isAdmin = signal(false);
  checkingOut = signal<number | null>(null);
  billStatusMap = signal<Record<number, string>>({});

  ngOnInit(): void {
    this.isAdmin.set(this.auth.isAdmin());
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading.set(true);
    this.reservationService.getMyReservations(this.auth.getUserId()).subscribe({
      next: (resList) => {
        this.reservations.set(resList);
        this.billingService.getMyBills(this.auth.getUserId()).subscribe({
          next: (billsList) => {
            const map: Record<number, string> = {};
            billsList.forEach(b => {
              if (b.reservationId) {
                map[b.reservationId] = b.paymentStatus ?? 'PENDING';
              }
            });
            this.billStatusMap.set(map);
            this.loading.set(false);
          },
          error: () => {
            this.loading.set(false);
          }
        });
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  checkIn(reservation: Reservation): void {
    this.checkingOut.set(reservation.reservationId!);
    const updated = { ...reservation, status: 'CHECKED_IN' };
    this.reservationService.updateReservation(reservation.reservationId!, updated).subscribe({
      next: () => {
        this.roomService.getRoomByNumber(reservation.roomNumber).subscribe({
          next: (room) => {
            const checkInDate = new Date(reservation.checkInDate);
            const checkOutDate = new Date(reservation.checkOutDate);
            const nights = Math.max(1, Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)));
            const roomCharges = room.price * nights;

            this.billingService.generateBill({
              reservationId: reservation.reservationId!,
              totalAmount: roomCharges,
              additionalCharges: 0,
              paymentStatus: 'PENDING'
            }).subscribe({
              next: () => {
                this.checkingOut.set(null);
                this.successMsg.set(`✅ Checked In successfully! Bill of ₹${roomCharges} generated. Please pay it to checkout.`);
                this.loadReservations();
                setTimeout(() => this.successMsg.set(''), 6000);
              },
              error: (err) => {
                this.checkingOut.set(null);
                this.errorMsg.set('Checked in, but failed to generate bill.');
                this.loadReservations();
                setTimeout(() => this.errorMsg.set(''), 4000);
              }
            });
          },
          error: () => {
            this.checkingOut.set(null);
            this.errorMsg.set('Checked in, but failed to load room details for bill generation.');
            this.loadReservations();
          }
        });
      },
      error: (err) => {
        this.checkingOut.set(null);
        this.errorMsg.set(err.error?.message ?? 'Check-in failed.');
        setTimeout(() => this.errorMsg.set(''), 4000);
      }
    });
  }

  payReservationBill(reservationId: number): void {
    this.billingService.getBillByReservation(reservationId).subscribe({
      next: (bill) => {
        if (!bill.billId) return;
        if (!confirm(`Pay ₹${bill.totalAmount} for this booking?`)) return;
        this.checkingOut.set(reservationId);
        this.billingService.payBill(bill.billId).subscribe({
          next: () => {
            this.checkingOut.set(null);
            this.successMsg.set('Payment successful! ✅');
            this.loadReservations();
            setTimeout(() => this.successMsg.set(''), 3000);
          },
          error: (err) => {
            this.checkingOut.set(null);
            this.errorMsg.set(err.error?.message ?? 'Payment failed.');
            setTimeout(() => this.errorMsg.set(''), 4000);
          }
        });
      },
      error: () => {
        this.errorMsg.set('Failed to find bill for this reservation.');
        setTimeout(() => this.errorMsg.set(''), 4000);
      }
    });
  }

  checkout(reservation: Reservation): void {
    if (!confirm(`Room ${reservation.roomNumber} checkout karein?`)) return;
    this.checkingOut.set(reservation.reservationId!);
    const updated = { ...reservation, status: 'CHECKED_OUT' };
    this.reservationService.updateReservation(reservation.reservationId!, updated).subscribe({
      next: () => {
        this.checkingOut.set(null);
        this.successMsg.set('Checked out successfully! ✅');
        this.loadReservations();
        setTimeout(() => this.successMsg.set(''), 4000);
      },
      error: (err) => {
        this.checkingOut.set(null);
        this.errorMsg.set(err.error?.message ?? 'Checkout failed.');
        setTimeout(() => this.errorMsg.set(''), 4000);
      }
    });
  }

  cancel(id: number): void {
    if (!confirm('Cancel this reservation?')) return;
    this.reservationService.cancelReservation(id).subscribe({
      next: () => {
        this.successMsg.set('Reservation cancelled.');
        this.loadReservations();
        setTimeout(() => this.successMsg.set(''), 3000);
      }
    });
  }

  logout(): void { this.auth.logout(); }
}
