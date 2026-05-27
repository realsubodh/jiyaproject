import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { fullName: string; email: string; mobileNumber: string; password: string; }
export interface LoginResponse { token: string; userId: number; email: string; role: string; }
export interface ApiResponse<T> { success: boolean; message: string; data: T; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Angular 21: inject() in field position is preferred over constructor DI
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = environment.userServiceUrl;

  login(request: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.baseUrl}/api/auth/login`, request).pipe(
      tap(response => {
        if (response.data) {
          localStorage.setItem('jwt_token', response.data.token);
          localStorage.setItem('user_id', String(response.data.userId));
          localStorage.setItem('user_role', response.data.role);
          localStorage.setItem('user_email', response.data.email);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.baseUrl}/api/auth/register`, request);
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  getToken(): string | null { return localStorage.getItem('jwt_token'); }
  getUserId(): number { return Number(localStorage.getItem('user_id')); }
  getRole(): string { return localStorage.getItem('user_role') ?? ''; }
  isLoggedIn(): boolean { return !!this.getToken(); }
  isAdmin(): boolean { return this.getRole() === 'ADMIN'; }

  getAllUsers(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.baseUrl}/api/users/admin/all`);
  }
}
