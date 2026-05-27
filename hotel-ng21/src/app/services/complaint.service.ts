import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Complaint {
  complaintId?: number;
  userId: number;
  roomNumber?: number;
  contactNumber: string;
  complaintType: string;
  feedback?: string;
  status?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class ComplaintService {
  private http = inject(HttpClient);
  private baseUrl = environment.complaintServiceUrl;

  raiseComplaint(complaint: Complaint): Observable<Complaint> {
    return this.http.post<Complaint>(`${this.baseUrl}/api/complaints`, complaint);
  }

  getMyComplaints(userId: number): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/api/complaints/user/${userId}`);
  }

  getComplaintById(id: number): Observable<Complaint> {
    return this.http.get<Complaint>(`${this.baseUrl}/api/complaints/${id}`);
  }

  addFeedback(id: number, feedback: string): Observable<Complaint> {
    return this.http.patch<Complaint>(`${this.baseUrl}/api/complaints/${id}/feedback`, { feedback });
  }

  getAllComplaints(): Observable<Complaint[]> {
    return this.http.get<Complaint[]>(`${this.baseUrl}/api/complaints/admin/all`);
  }

  updateComplaintStatus(id: number, status: string): Observable<Complaint> {
    return this.http.patch<Complaint>(`${this.baseUrl}/api/complaints/admin/${id}/status`, { status });
  }

  deleteComplaint(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/api/complaints/admin/${id}`);
  }
}
