import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Room {
  roomNumber: number;
  roomType: string;
  price: number;
  roomStatus: string;
  availabilityDate?: string;
}

@Injectable({ providedIn: 'root' })
export class RoomService {
  private http = inject(HttpClient);
  private baseUrl = environment.roomServiceUrl;

  getAvailableRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.baseUrl}/api/rooms/available`);
  }

  getAllRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.baseUrl}/api/rooms`);
  }

  getRoomByNumber(roomNumber: number): Observable<Room> {
    return this.http.get<Room>(`${this.baseUrl}/api/rooms/${roomNumber}`);
  }

  addRoom(room: Room): Observable<Room> {
    return this.http.post<Room>(`${this.baseUrl}/api/rooms`, room);
  }

  updateRoom(roomNumber: number, room: Room): Observable<Room> {
    return this.http.put<Room>(`${this.baseUrl}/api/rooms/${roomNumber}`, room);
  }

  updateRoomStatus(roomNumber: number, status: string, availabilityDate?: string): Observable<Room> {
    return this.http.patch<Room>(`${this.baseUrl}/api/rooms/${roomNumber}/status`, { status, availabilityDate });
  }

  deleteRoom(roomNumber: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/api/rooms/${roomNumber}`);
  }
}
