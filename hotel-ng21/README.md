# Hotel Management System — Angular 21.2.11

## Angular 17 → 21 Migration Summary

### Kya kya badla gaya

| Feature | Angular 17 (Purana) | Angular 21 (Naya) |
|---------|---------------------|-------------------|
| HTTP Interceptor | Class-based `HttpInterceptor` + `withInterceptorsFromDi()` | Functional `HttpInterceptorFn` + `withInterceptors([])` |
| Guards | Class-based `@Injectable CanActivate` | Functional `CanActivateFn` with `inject()` |
| Template control flow | `*ngIf`, `*ngFor` (CommonModule) | `@if`, `@for`, `@empty` (built-in, no import needed) |
| Dependency Injection | Constructor-based `constructor(private x: X)` | Field `inject()`: `private x = inject(X)` |
| State management | Plain class properties | `signal()` reactive primitives |
| `provideZoneChangeDetection` | Not used | Added with `eventCoalescing: true` |
| CommonModule | Required for NgIf/NgFor | Removed — use standalone pipes directly |
| `withComponentInputBinding()` | Not used | Added to router for input binding support |
| zone.js | `~0.14.2` | `~0.15.0` |
| TypeScript | `~5.2.2` | `~5.8.0` |

### Run karne ke liye

```bash
npm install
npm start
```

Backend services:
- User Service: `http://localhost:8080`
- Room Service: `http://localhost:8081`
- Complaint Service: `http://localhost:8082`
