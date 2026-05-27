import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Reservation {
  reservationId?: number;
  userId: number;
  roomNumber: number;
  bookingDate?: string;
  checkInDate: string;
  checkOutDate: string;
  status?: string;
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private http = inject(HttpClient);
  private baseUrl = environment.roomServiceUrl;

  bookRoom(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.baseUrl}/api/reservations`, reservation);
  }

  getMyReservations(userId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/api/reservations/user/${userId}`);
  }

  getAllReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/api/reservations`);
  }

  getReservationById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.baseUrl}/api/reservations/${id}`);
  }

  cancelReservation(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/api/reservations/${id}/cancel`);
  }

  updateReservation(id: number, reservation: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.baseUrl}/api/reservations/${id}`, reservation);
  }

  getUpcomingReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/api/reservations/upcoming`);
  }
}
