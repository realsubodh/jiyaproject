import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { jwtInterceptor } from './interceptors/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Angular 21: zoneless-ready; provideZoneChangeDetection is preferred
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    // Angular 21: functional interceptors (withInterceptors) — class-based + withInterceptorsFromDi is deprecated
    provideHttpClient(withInterceptors([jwtInterceptor]))
  ]
};
