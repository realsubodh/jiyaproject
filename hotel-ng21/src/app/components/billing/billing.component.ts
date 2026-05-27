import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BillingService, Bill } from '../../services/billing.service';
import { ReservationService, Reservation } from '../../services/reservation.service';
import { AuthService } from '../../services/auth.service';

interface BillWithReservation extends Bill {
  reservation?: Reservation;
}

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="layout">
      <nav class="sidebar">
        <div class="logo">🏨 Hotel Mgmt</div>
        <ul>
          <li><a routerLink="/dashboard">🏠 Dashboard</a></li>
          <li><a routerLink="/rooms">🛏️ Rooms</a></li>
          <li><a routerLink="/reservations">📅 Reservations</a></li>
          <li><a routerLink="/billing" class="active">🧾 Billing</a></li>
          <li><a routerLink="/complaints">📋 Complaints</a></li>
          @if (isAdmin()) {
            <li><a routerLink="/admin">⚙️ Admin</a></li>
          }
        </ul>
        <button class="logout-btn" (click)="logout()">🚪 Logout</button>
      </nav>

      <main class="content">
        <div class="page-header">
          <div>
            <h1>🧾 My Bills</h1>
            <p class="subtitle">Apne saare invoices aur payments yahan dekhein</p>
          </div>
          <div class="summary-chips">
            <span class="chip pending">⏳ Pending: {{ pendingCount() }}</span>
            <span class="chip paid">✅ Paid: {{ paidCount() }}</span>
          </div>
        </div>

        @if (successMsg()) {
          <div class="alert success">✅ {{ successMsg() }}</div>
        }
        @if (errorMsg()) {
          <div class="alert error">❌ {{ errorMsg() }}</div>
        }

        @if (loading()) {
          <div class="loading-state">
            <div class="spinner"></div>
            <p>Bills load ho rahe hain...</p>
          </div>
        } @else if (bills().length === 0) {
          <div class="empty-state">
            <span class="empty-icon">🧾</span>
            <h3>Koi bill nahi mila</h3>
            <p>Jab aap room book karenge aur checkout complete hoga, bills yahan dikhenge.</p>
            <a routerLink="/rooms" class="btn-primary">Rooms Browse Karein</a>
          </div>
        } @else {
          <div class="bills-grid">
            @for (bill of bills(); track bill.billId) {
              <div class="bill-card" [class.paid]="bill.paymentStatus === 'PAID'" [class.pending]="bill.paymentStatus === 'PENDING'">
                <div class="bill-header">
                  <div class="bill-id">
                    <span class="label">Invoice</span>
                    <span class="value">#{{ bill.billId }}</span>
                  </div>
                  <span class="status-badge" [class]="bill.paymentStatus?.toLowerCase()">
                    {{ bill.paymentStatus === 'PAID' ? '✅ Paid' : bill.paymentStatus === 'PENDING' ? '⏳ Pending' : '❌ Cancelled' }}
                  </span>
                </div>

                <div class="bill-body">
                  <div class="info-row">
                    <span class="info-label">📅 Reservation ID</span>
                    <span class="info-value">#{{ bill.reservationId }}</span>
                  </div>
                  @if (bill.reservation) {
                    <div class="info-row">
                      <span class="info-label">🛏️ Room</span>
                      <span class="info-value">Room {{ bill.reservation.roomNumber }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">📆 Check-in</span>
                      <span class="info-value">{{ bill.reservation.checkInDate }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">📆 Check-out</span>
                      <span class="info-value">{{ bill.reservation.checkOutDate }}</span>
                    </div>
                  }
                  <div class="info-row">
                    <span class="info-label">💰 Additional Charges</span>
                    <span class="info-value">₹{{ bill.additionalCharges ?? 0 }}</span>
                  </div>
                </div>

                <div class="bill-footer">
                  <div class="total-amount">
                    <span class="total-label">Total Amount</span>
                    <span class="total-value">₹{{ bill.totalAmount }}</span>
                  </div>
                  @if (bill.paymentStatus === 'PENDING') {
                    <button class="pay-btn" (click)="payBill(bill.billId!)" [disabled]="payingId() === bill.billId">
                      {{ payingId() === bill.billId ? '⏳ Processing...' : '💳 Pay Now' }}
                    </button>
                  }
                  @if (bill.paymentStatus === 'PAID') {
                    <button class="download-btn" (click)="downloadInvoice(bill)">
                      📄 Invoice Download
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        }

        <!-- Invoice Modal -->
        @if (invoiceBill()) {
          <div class="modal-overlay" (click)="closeInvoice()">
            <div class="invoice-modal" (click)="$event.stopPropagation()">
              <div class="invoice-header">
                <div>
                  <h2>🏨 Hotel Management System</h2>
                  <p>Tax Invoice / Receipt</p>
                </div>
                <div class="invoice-meta">
                  <p><strong>Invoice #:</strong> {{ invoiceBill()?.billId }}</p>
                  <p><strong>Date:</strong> {{ today }}</p>
                </div>
              </div>
              <hr />
              <div class="invoice-details">
                <div class="detail-section">
                  <h4>Booking Details</h4>
                  <p>Reservation ID: #{{ invoiceBill()?.reservationId }}</p>
                  @if (invoiceBill()?.reservation) {
                    <p>Room: {{ invoiceBill()?.reservation?.roomNumber }}</p>
                    <p>Check-in: {{ invoiceBill()?.reservation?.checkInDate }}</p>
                    <p>Check-out: {{ invoiceBill()?.reservation?.checkOutDate }}</p>
                  }
                </div>
                <div class="amount-section">
                  <div class="amount-row">
                    <span>Room Charges</span>
                    <span>₹{{ (invoiceBill()?.totalAmount ?? 0) - (invoiceBill()?.additionalCharges ?? 0) }}</span>
                  </div>
                  <div class="amount-row">
                    <span>Additional Charges</span>
                    <span>₹{{ invoiceBill()?.additionalCharges ?? 0 }}</span>
                  </div>
                  <div class="amount-row total">
                    <span>Total Amount</span>
                    <span>₹{{ invoiceBill()?.totalAmount }}</span>
                  </div>
                  <div class="amount-row">
                    <span>Payment Status</span>
                    <span class="paid-text">{{ invoiceBill()?.paymentStatus }}</span>
                  </div>
                </div>
              </div>
              <div class="invoice-actions">
                <button class="btn-primary" (click)="printInvoice()">🖨️ Print</button>
                <button class="btn-secondary" (click)="closeInvoice()">Close</button>
              </div>
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    /* Layout */
    .layout { display:flex; min-height:100vh; }
    .sidebar { width:220px; background:#1a202c; color:white; padding:1.5rem 0; display:flex; flex-direction:column; }
    .logo { font-size:1.1rem; font-weight:700; padding:0 1.5rem 1.5rem; border-bottom:1px solid #2d3748; }
    ul { list-style:none; padding:0; margin:1rem 0; flex:1; }
    ul li a { display:block; padding:0.75rem 1.5rem; color:#a0aec0; text-decoration:none; font-size:0.9rem; transition:all 0.2s; border-left:3px solid transparent; }
    ul li a:hover { background:#2d3748; color:white; border-left-color:#4299e1; }
    ul li a.active { background:#2d3748; color:#63b3ed; border-left-color:#4299e1; font-weight:600; }
    .logout-btn { margin:0.5rem 1rem; padding:0.65rem; background:#e53e3e; color:white; border:none; border-radius:6px; cursor:pointer; font-size:0.85rem; }

    /* Content */
    .content { flex:1; background:#f0f4f8; padding:2rem; overflow-y:auto; }

    .page-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:2rem; flex-wrap:wrap; gap:1rem; }
    h1 { font-size:1.8rem; color:#1a202c; margin-bottom:0.2rem; }
    .subtitle { color:#718096; font-size:0.9rem; }

    .summary-chips { display:flex; gap:0.75rem; }
    .chip { padding:0.5rem 1rem; border-radius:20px; font-size:0.85rem; font-weight:600; }
    .chip.pending { background:#fef3c7; color:#92400e; border:1px solid #fcd34d; }
    .chip.paid { background:#d1fae5; color:#065f46; border:1px solid #6ee7b7; }

    /* Alerts */
    .alert { padding:0.85rem 1rem; border-radius:8px; margin-bottom:1.5rem; font-weight:500; }
    .alert.success { background:#d1fae5; color:#065f46; border:1px solid #6ee7b7; }
    .alert.error { background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; }

    /* Loading */
    .loading-state { text-align:center; padding:4rem; color:#718096; }
    .spinner { width:40px; height:40px; border:3px solid #e2e8f0; border-top-color:#4299e1; border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 1rem; }
    @keyframes spin { to { transform:rotate(360deg); } }

    /* Empty state */
    .empty-state { text-align:center; padding:4rem 2rem; background:white; border-radius:16px; box-shadow:0 2px 12px rgba(0,0,0,0.06); }
    .empty-icon { font-size:4rem; display:block; margin-bottom:1rem; }
    .empty-state h3 { color:#2d3748; margin-bottom:0.5rem; font-size:1.3rem; }
    .empty-state p { color:#718096; margin-bottom:1.5rem; }
    .btn-primary { display:inline-block; padding:0.7rem 1.5rem; background:#4299e1; color:white; border-radius:8px; text-decoration:none; font-weight:600; border:none; cursor:pointer; }

    /* Bills Grid */
    .bills-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(320px, 1fr)); gap:1.5rem; }

    .bill-card { background:white; border-radius:16px; overflow:hidden; box-shadow:0 2px 12px rgba(0,0,0,0.06); transition:transform 0.2s, box-shadow 0.2s; border-top:4px solid #e2e8f0; }
    .bill-card:hover { transform:translateY(-3px); box-shadow:0 8px 24px rgba(0,0,0,0.1); }
    .bill-card.paid { border-top-color:#48bb78; }
    .bill-card.pending { border-top-color:#ed8936; }

    .bill-header { display:flex; justify-content:space-between; align-items:center; padding:1.2rem 1.5rem; border-bottom:1px solid #f0f4f8; }
    .bill-id .label { font-size:0.75rem; color:#a0aec0; text-transform:uppercase; letter-spacing:0.05em; display:block; }
    .bill-id .value { font-size:1.2rem; font-weight:700; color:#2d3748; }

    .status-badge { padding:0.3rem 0.8rem; border-radius:20px; font-size:0.8rem; font-weight:600; }
    .status-badge.paid { background:#d1fae5; color:#065f46; }
    .status-badge.pending { background:#fef3c7; color:#92400e; }
    .status-badge.cancelled { background:#fee2e2; color:#991b1b; }

    .bill-body { padding:1.2rem 1.5rem; }
    .info-row { display:flex; justify-content:space-between; align-items:center; padding:0.4rem 0; border-bottom:1px dashed #f0f4f8; }
    .info-row:last-child { border-bottom:none; }
    .info-label { color:#718096; font-size:0.85rem; }
    .info-value { color:#2d3748; font-weight:500; font-size:0.9rem; }

    .bill-footer { padding:1.2rem 1.5rem; background:#f8fafc; display:flex; justify-content:space-between; align-items:center; gap:1rem; }
    .total-amount { }
    .total-label { font-size:0.75rem; color:#718096; text-transform:uppercase; letter-spacing:0.05em; display:block; }
    .total-value { font-size:1.5rem; font-weight:700; color:#2d3748; }

    .pay-btn { padding:0.65rem 1.3rem; background:linear-gradient(135deg, #667eea 0%, #764ba2 100%); color:white; border:none; border-radius:8px; cursor:pointer; font-weight:600; font-size:0.9rem; white-space:nowrap; transition:opacity 0.2s; }
    .pay-btn:disabled { opacity:0.6; cursor:not-allowed; }
    .pay-btn:hover:not(:disabled) { opacity:0.9; }

    .download-btn { padding:0.65rem 1.3rem; background:white; color:#4299e1; border:1.5px solid #4299e1; border-radius:8px; cursor:pointer; font-weight:600; font-size:0.9rem; white-space:nowrap; }
    .download-btn:hover { background:#ebf8ff; }

    /* Invoice Modal */
    .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:1000; padding:1rem; }
    .invoice-modal { background:white; border-radius:16px; width:100%; max-width:520px; padding:2rem; box-shadow:0 20px 60px rgba(0,0,0,0.3); }
    .invoice-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1.5rem; }
    .invoice-header h2 { color:#1a202c; font-size:1.2rem; margin-bottom:0.3rem; }
    .invoice-header p { color:#718096; font-size:0.85rem; }
    .invoice-meta { text-align:right; color:#4a5568; font-size:0.85rem; }
    .invoice-meta p { margin-bottom:0.2rem; }
    hr { border:none; border-top:2px solid #e2e8f0; margin:1rem 0; }

    .invoice-details { display:grid; grid-template-columns:1fr 1fr; gap:2rem; margin:1.5rem 0; }
    .detail-section h4 { color:#2d3748; margin-bottom:0.8rem; font-size:0.9rem; text-transform:uppercase; letter-spacing:0.05em; }
    .detail-section p { color:#4a5568; font-size:0.9rem; margin-bottom:0.4rem; }

    .amount-section { }
    .amount-row { display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid #f0f4f8; font-size:0.9rem; color:#4a5568; }
    .amount-row.total { font-weight:700; color:#1a202c; font-size:1rem; border-top:2px solid #e2e8f0; border-bottom:none; padding-top:0.8rem; }
    .paid-text { color:#48bb78; font-weight:600; }

    .invoice-actions { display:flex; gap:1rem; margin-top:1.5rem; justify-content:flex-end; }
    .btn-secondary { padding:0.65rem 1.3rem; background:#f0f4f8; color:#4a5568; border:none; border-radius:8px; cursor:pointer; font-weight:600; }

    @media print {
      .sidebar, .logout-btn, .invoice-actions { display:none; }
      .invoice-modal { box-shadow:none; max-width:100%; }
    }
  `]
})
export class BillingComponent implements OnInit {
  private billingService = inject(BillingService);
  private reservationService = inject(ReservationService);
  private auth = inject(AuthService);

  bills = signal<BillWithReservation[]>([]);
  loading = signal(true);
  successMsg = signal('');
  errorMsg = signal('');
  payingId = signal<number | null>(null);
  invoiceBill = signal<BillWithReservation | null>(null);
  isAdmin = signal(false);
  today = new Date().toLocaleDateString('en-IN');

  pendingCount = () => this.bills().filter(b => b.paymentStatus === 'PENDING').length;
  paidCount = () => this.bills().filter(b => b.paymentStatus === 'PAID').length;

  ngOnInit(): void {
    this.isAdmin.set(this.auth.isAdmin());
    this.loadBills();
  }

  loadBills(): void {
    this.loading.set(true);
    this.billingService.getMyBills(this.auth.getUserId()).subscribe({
      next: (bills) => {
        // Har bill ke saath reservation details bhi fetch karo
        if (bills.length === 0) {
          this.bills.set([]);
          this.loading.set(false);
          return;
        }
        const billsWithRes: BillWithReservation[] = bills;
        let loaded = 0;
        bills.forEach((bill, i) => {
          this.reservationService.getReservationById(bill.reservationId).subscribe({
            next: (res) => {
              billsWithRes[i] = { ...bill, reservation: res };
              loaded++;
              if (loaded === bills.length) {
                this.bills.set([...billsWithRes]);
                this.loading.set(false);
              }
            },
            error: () => {
              loaded++;
              if (loaded === bills.length) {
                this.bills.set([...billsWithRes]);
                this.loading.set(false);
              }
            }
          });
        });
      },
      error: () => {
        this.loading.set(false);
        this.errorMsg.set('Bills load karne mein error aaya.');
      }
    });
  }

  payBill(billId: number): void {
    if (!confirm('Kya aap yeh payment confirm karna chahte hain?')) return;
    this.payingId.set(billId);
    this.billingService.payBill(billId).subscribe({
      next: () => {
        this.payingId.set(null);
        this.successMsg.set('Payment successful! ✅');
        this.bills.update(list =>
          list.map(b => b.billId === billId ? { ...b, paymentStatus: 'PAID' } : b)
        );
        setTimeout(() => this.successMsg.set(''), 4000);
      },
      error: (err) => {
        this.payingId.set(null);
        this.errorMsg.set(err.error?.message ?? 'Payment fail ho gayi. Dobara try karein.');
        setTimeout(() => this.errorMsg.set(''), 4000);
      }
    });
  }

  downloadInvoice(bill: BillWithReservation): void {
    this.invoiceBill.set(bill);
  }

  closeInvoice(): void {
    this.invoiceBill.set(null);
  }

  printInvoice(): void {
    window.print();
  }

  logout(): void { this.auth.logout(); }
}
