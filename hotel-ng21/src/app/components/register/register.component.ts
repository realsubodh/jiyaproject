import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>🏨 Hotel Management</h2>
        <h3>Register</h3>
        @if (errorMsg()) {
          <div class="error">{{ errorMsg() }}</div>
        }
        @if (successMsg()) {
          <div class="success">{{ successMsg() }}</div>
        }
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" [(ngModel)]="fullName" placeholder="Enter full name" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" [(ngModel)]="email" placeholder="Enter email" />
        </div>
        <div class="form-group">
          <label>Mobile Number</label>
          <input type="text" [(ngModel)]="mobileNumber" placeholder="10-digit mobile number" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" [(ngModel)]="password" placeholder="Enter password" />
        </div>
        <button (click)="register()" [disabled]="loading()">
          {{ loading() ? 'Registering...' : 'Register' }}
        </button>
        <p>Already have an account? <a routerLink="/login">Login</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display:flex; justify-content:center; align-items:center; min-height:100vh; background:#f0f4f8; }
    .auth-card { background:white; padding:2rem; border-radius:12px; box-shadow:0 4px 20px rgba(0,0,0,0.1); width:100%; max-width:400px; }
    h2 { text-align:center; color:#2d3748; margin-bottom:0.5rem; }
    h3 { text-align:center; color:#4a5568; margin-bottom:1.5rem; }
    .form-group { margin-bottom:1rem; }
    label { display:block; margin-bottom:0.3rem; color:#4a5568; font-weight:500; }
    input { width:100%; padding:0.7rem; border:1px solid #e2e8f0; border-radius:6px; font-size:1rem; box-sizing:border-box; }
    button { width:100%; padding:0.8rem; background:#48bb78; color:white; border:none; border-radius:6px; font-size:1rem; cursor:pointer; margin-top:1rem; }
    button:hover { background:#38a169; }
    button:disabled { background:#a0aec0; cursor:not-allowed; }
    .error { background:#fed7d7; color:#c53030; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    .success { background:#c6f6d5; color:#276749; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    p { text-align:center; margin-top:1rem; color:#4a5568; }
    a { color:#4299e1; text-decoration:none; }
  `]
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  fullName = '';
  email = '';
  mobileNumber = '';
  password = '';
  loading = signal(false);
  errorMsg = signal('');
  successMsg = signal('');

  register(): void {
    this.loading.set(true);
    this.errorMsg.set('');
    this.auth.register({
      fullName: this.fullName,
      email: this.email,
      mobileNumber: this.mobileNumber,
      password: this.password
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMsg.set('Registered successfully! Redirecting to login...');
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.error?.data && typeof err.error.data === 'object') {
          const fieldErrors = Object.entries(err.error.data)
            .map(([field, msg]) => `${msg}`)
            .join(', ');
          this.errorMsg.set(`Validation failed: ${fieldErrors}`);
        } else {
          this.errorMsg.set(err.error?.message ?? 'Registration failed.');
        }
      }
    });
  }
}
