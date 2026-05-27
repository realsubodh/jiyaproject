# Hotel Management System - Setup Guide

## Architecture
- **Eureka Server** (port 8761) - Service discovery
- **User Service** (port 8080) - Auth, user management
- **Room Service** (port 8081) - Rooms, reservations, bills
- **Complaint Service** (port 8082) - Complaint management
- **Angular Frontend** (port 4200) - UI

All Spring Boot services now use H2 in-memory database (no PostgreSQL needed!).

## Step 1: Start Eureka Server
```bash
cd hotel-eureka-server
mvn spring-boot:run
```
Check: http://localhost:8761

## Step 2: Start Backend Services (in separate terminals)
```bash
cd user-management-service && mvn spring-boot:run
cd room-service && mvn spring-boot:run
cd complaint-management-service && mvn spring-boot:run
```

## Step 3: Start Angular Frontend
```bash
cd hotel-angular-frontend
npm install
ng serve
```
Open: http://localhost:4200

## H2 Console (Database Browser)
- User Service DB:      http://localhost:8080/h2-console   (JDBC: jdbc:h2:mem:user_service_db)
- Room Service DB:      http://localhost:8081/h2-console   (JDBC: jdbc:h2:mem:room_service_db)
- Complaint Service DB: http://localhost:8082/h2-console   (JDBC: jdbc:h2:mem:complaint_service_db)
Username: sa | Password: (empty)

## Default Login Credentials
| Role     | Email                | Password |
|----------|----------------------|----------|
| ADMIN    | admin@hotel.com      | admin123 |
| CUSTOMER | john@example.com     | john123  |
| CUSTOMER | jane@example.com     | jane123  |

## APIs Summary
### User Service (8080)
- POST /api/auth/register
- POST /api/auth/login
- GET  /api/users/{id}

### Room Service (8081)
- GET  /api/rooms/available
- GET  /api/rooms (ADMIN)
- POST /api/rooms (ADMIN)
- POST /api/reservations
- GET  /api/reservations/user/{userId}
- GET  /api/bills/reservation/{id}

### Complaint Service (8082)
- POST /api/complaints
- GET  /api/complaints/user/{userId}
- GET  /api/complaints/admin/all (ADMIN)
