# Hotel Management System - Microservices Architecture

## Architecture Overview

```
Hotel Management System
│
├── 🌐 Eureka Server (Port: 8761)        ← Service Registry
│
├── 👤 User Management Service (Port: 8080)
│   ├── POST   /api/auth/register         ← Register new user
│   ├── POST   /api/auth/login            ← Login → returns JWT token
│   ├── GET    /api/users/{id}            ← Get user profile
│   ├── PUT    /api/users/{id}            ← Update profile
│   ├── GET    /api/users/validate/{id}   ← Validate user (for Feign)
│   └── GET    /api/users/admin/all       ← Admin: get all users
│
├── 🏨 Room Service (Port: 8081)
│   ├── Room Management
│   │   ├── GET    /api/rooms             ← Admin: all rooms
│   │   ├── GET    /api/rooms/available   ← Available rooms (public)
│   │   ├── GET    /api/rooms/{num}       ← Get room by number
│   │   ├── POST   /api/rooms            ← Admin: add room
│   │   ├── PUT    /api/rooms/{num}       ← Admin: update room
│   │   ├── PATCH  /api/rooms/{num}/status← Admin: update status
│   │   └── DELETE /api/rooms/{num}       ← Admin: delete room
│   ├── Reservation Management
│   │   ├── POST   /api/reservations      ← Book a room
│   │   ├── GET    /api/reservations      ← Admin: all bookings
│   │   ├── GET    /api/reservations/{id} ← Get booking
│   │   ├── GET    /api/reservations/user/{userId} ← User bookings
│   │   ├── GET    /api/reservations/upcoming      ← Upcoming
│   │   ├── PUT    /api/reservations/{id} ← Update booking
│   │   └── DELETE /api/reservations/{id}/cancel ← Cancel
│   └── Billing Management
│       ├── GET    /api/bills/reservation/{id} ← Get bill
│       ├── GET    /api/bills             ← Admin: all bills
│       └── PATCH  /api/bills/{id}/payment ← Update payment
│
└── 📋 Complaint Service (Port: 8082)
    ├── POST   /api/complaints            ← Raise complaint
    ├── GET    /api/complaints/{id}       ← View complaint
    ├── GET    /api/complaints/user/{id}  ← User complaints
    ├── PATCH  /api/complaints/{id}/feedback ← Add feedback
    ├── GET    /api/complaints/admin/all  ← Admin: all
    ├── PATCH  /api/complaints/admin/{id}/status ← Update status
    └── DELETE /api/complaints/admin/{id} ← Admin: delete
```

## Service Communication (Feign Clients)

```
Room Service ──────Feign──────► User Management Service
                                  (validates userId before booking)

Complaint Service ──Feign──────► User Management Service
                                  (validates userId before complaint)
```

## JWT Token Flow

```
1. User logs in → User Service issues JWT token
2. Token contains: email, role (ADMIN/CUSTOMER), userId
3. All subsequent requests include: Authorization: Bearer <token>
4. Each service has JwtFilter that validates the token
5. Role-based endpoints enforced via @PreAuthorize
```

## Database Setup (PostgreSQL)

```sql
-- User Service DB (port 5432)
CREATE DATABASE user_service_db;

-- Room Service DB (port 5433)
CREATE DATABASE room_service_db;

-- Complaint Service DB (port 5434)
CREATE DATABASE complaint_service_db;
```

## Startup Order

```
1. Start PostgreSQL (all 3 DBs)
2. Start Eureka Server     → http://localhost:8761
3. Start User Service      → http://localhost:8080
4. Start Room Service      → http://localhost:8081
5. Start Complaint Service → http://localhost:8082
6. Start Angular Frontend  → http://localhost:4200
```

## Angular Frontend Structure (Recommended)

```
src/app/
├── core/
│   ├── guards/
│   │   ├── auth.guard.ts          ← Redirect if not logged in
│   │   └── role.guard.ts          ← Admin-only routes
│   ├── interceptors/
│   │   └── jwt.interceptor.ts     ← Auto-attach Bearer token
│   └── services/
│       ├── auth.service.ts
│       ├── room.service.ts
│       ├── reservation.service.ts
│       ├── bill.service.ts
│       └── complaint.service.ts
├── features/
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   ├── customer/
│   │   ├── dashboard/
│   │   ├── rooms/
│   │   ├── my-bookings/
│   │   ├── my-bills/
│   │   └── complaints/
│   └── admin/
│       ├── dashboard/
│       ├── manage-rooms/
│       ├── all-bookings/
│       ├── all-bills/
│       ├── all-users/
│       └── all-complaints/
└── shared/
    ├── components/
    └── models/
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Service Registry | Spring Cloud Netflix Eureka |
| Backend | Spring Boot 3.2.5, Java 17 |
| Security | Spring Security + JWT (jjwt 0.11.5) |
| Service Comm | Spring Cloud OpenFeign |
| Database | PostgreSQL (separate DB per service) |
| Build Tool | Maven |
| Frontend | Angular 17+ |
| Validation | Spring Boot Validation (Jakarta) |
| ORM | Spring Data JPA + Hibernate |

## API Testing (Postman)

### Step 1: Register
POST http://localhost:8080/api/auth/register
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "mobileNumber": "9876543210",
  "password": "password123"
}
```

### Step 2: Login → Copy token
POST http://localhost:8080/api/auth/login
```json
{ "email": "john@example.com", "password": "password123" }
```

### Step 3: Use token in all other requests
Header: Authorization: Bearer <your-token-here>

### Step 4: Book a Room
POST http://localhost:8081/api/reservations
```json
{
  "userId": 1,
  "roomNumber": 101,
  "checkInDate": "2026-06-01",
  "checkOutDate": "2026-06-05"
}
```

### Step 5: Raise Complaint
POST http://localhost:8082/api/complaints
```json
{
  "userId": 1,
  "roomNumber": 101,
  "contactNumber": "9876543210",
  "complaintType": "Cleanliness",
  "feedback": "Room was not clean"
}
```
