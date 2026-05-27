import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  // Angular 21: CommonModule hata diya — @if/@for built-in control flow use karo, NgIf nahin chahiye
  imports: [FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>🏨 Hotel Management</h2>
        <h3>Login</h3>
        @if (errorMsg()) {
          <div class="error">{{ errorMsg() }}</div>
        }
        <div class="form-group">
          <label>Email</label>
          <input type="email" [(ngModel)]="email" placeholder="Enter email" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" [(ngModel)]="password" placeholder="Enter password" />
        </div>
        <button (click)="login()" [disabled]="loading()">
          {{ loading() ? 'Logging in...' : 'Login' }}
        </button>
        <p>Don't have an account? <a routerLink="/register">Register</a></p>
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
    button { width:100%; padding:0.8rem; background:#4299e1; color:white; border:none; border-radius:6px; font-size:1rem; cursor:pointer; margin-top:1rem; }
    button:hover { background:#3182ce; }
    button:disabled { background:#a0aec0; cursor:not-allowed; }
    .error { background:#fed7d7; color:#c53030; padding:0.7rem; border-radius:6px; margin-bottom:1rem; }
    p { text-align:center; margin-top:1rem; color:#4a5568; }
    a { color:#4299e1; text-decoration:none; }
  `]
})
export class LoginComponent {
  // Angular 21: inject() + signal() preferred over constructor DI + plain properties
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  errorMsg = signal('');

  login(): void {
    this.loading.set(true);
    this.errorMsg.set('');
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        if (this.auth.isAdmin()) {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err.error?.message ?? 'Login failed. Check credentials.');
      }
    });
  }
}
