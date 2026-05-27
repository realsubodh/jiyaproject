import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Bill {
  billId?: number;
  reservationId: number;
  totalAmount: number;
  additionalCharges?: number;
  paymentStatus?: 'PENDING' | 'PAID' | 'CANCELLED';
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  private http = inject(HttpClient);
  private baseUrl = environment.roomServiceUrl; // Room Service ke andar hi hai billing

  // Reservation ke baad bill generate karna
  generateBill(bill: Bill): Observable<Bill> {
    return this.http.post<Bill>(`${this.baseUrl}/api/bills`, bill);
  }

  // Bill by reservation ID
  getBillByReservation(reservationId: number): Observable<Bill> {
    return this.http.get<Bill>(`${this.baseUrl}/api/bills/reservation/${reservationId}`);
  }

  // Mera saara bills (user ke)
  getMyBills(userId: number): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.baseUrl}/api/bills/user/${userId}`);
  }

  // Bill by ID
  getBillById(billId: number): Observable<Bill> {
    return this.http.get<Bill>(`${this.baseUrl}/api/bills/${billId}`);
  }

  // Payment karna
  payBill(billId: number): Observable<Bill> {
    return this.http.patch<Bill>(`${this.baseUrl}/api/bills/${billId}/pay`, {});
  }

  // Admin: saare bills
  getAllBills(): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.baseUrl}/api/bills`);
  }

  // Payment status update (Admin)
  updatePaymentStatus(billId: number, status: string): Observable<Bill> {
    return this.http.patch<Bill>(`${this.baseUrl}/api/bills/${billId}/status`, { paymentStatus: status });
  }
}
