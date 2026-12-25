# Gym Management System

A comprehensive, full-stack enterprise platform designed for gym administration and member lifecycle management.
The application operates on a decoupled architecture utilizing a Spring Boot REST API for backend services and a React Single Page Application (SPA) for the frontend interface.

**Live Application:** [https://gym-management-system-blond.vercel.app](https://gym-management-system-blond.vercel.app)
**Backend API:** `https://shivam9188-gym-backend.hf.space`
**API Documentation (Swagger):** `https://shivam9188-gym-backend.hf.space/swagger-ui/index.html`

## Screenshots

Sign in with the demo account to try it: `admin` / `admin123`.

### Today
Check-ins by hour, payments due and who just came in.

![Gym dashboard with check-ins by hour, payments due and recent check-ins](docs/screenshots/today.png)

### Attendance
![Checking a member in and the list of visits](docs/screenshots/attendance.png)

### Payments
![Payments list with status filters](docs/screenshots/payments.png)

### Members and plans
![Members list](docs/screenshots/members.png)

### Sign in
![Gym sign in page](docs/screenshots/login.png)

### On a phone
<img src="docs/screenshots/phone.png" alt="Gym dashboard on a phone" width="300" />

## 1. System Architecture

The application is engineered using the following technology stack:

- **Frontend:** React 19, Vite, React Router, Axios, and a small custom stylesheet. Deployed statically on Vercel.
- **Backend:** Java 17, Spring Boot 3.5.x, Spring Security, Spring Data JPA, Caffeine Cache (with granular TTLs). Containerized and deployed on Hugging Face Spaces.
- **Database:** PostgreSQL. Hosted on Supabase utilizing HikariCP with an optimized connection pool (10) and Keep-Alive mechanisms.
- **Security:** Stateless JSON Web Token (JWT) architecture leveraging `jjwt`.

## 2. Core Functional Modules

- **Authentication & Security:** JWT-driven access control featuring secure Refresh Token rotation, programmatic Rate Limiting, and XSS payload sanitization.
- **Administrative Control:** Dedicated workflows mapping to the `ROLE_ADMIN` authority, handling user verification, suspension, and account termination. A suspended user loses access immediately.
- **Operational Dashboard:** Real-time aggregation of active memberships, daily check-ins, trainer assignments, and revenue metrics (Hardware-optimized with Caffeine in-memory caching).
- **Member & Subscription Management:** Full paginated CRUD operations managing the association between registered members and their active subscription tiers.
- **Trainer Allocation:** Bidirectional mapping associating specialized trainers with respective gym members.
- **Attendance Tracking:** Time-stamped event logging for member facility access (check-in / check-out), utilizing paginated views.
- **Financial Tracking:** Centralized ledger for tracking membership dues, outstanding balances, and payment status updates.
- **Automated Notifications:** Asynchronous background cron tasks automatically dispatch email reminders for overdue payments without blocking the main server threads.
- **Data Export:** Secure endpoints allowing administrators to export complete member records to PDF and Excel formats.

## 3. Security Specifications

- **Endpoint Protection:** Public access is strictly localized to `/api/auth/**`. All operational endpoints demand a valid `Authorization: Bearer <token>` header.
- **Role-Based Access Control (RBAC):** Privileged endpoints (`/api/admin/**`) enforce strict `ROLE_ADMIN` validation.
- **Cross-Origin Resource Sharing (CORS):** The backend API explicitly whitelists the Vercel production origin and standard local development ports (`5173`, `5174`) to prevent unauthorized cross-origin execution.

## 4. Deployment Prerequisites

To build and run the application locally, the following environments are required:
- Java SE 17 or higher
- Node.js 18 or higher (with NPM)
- PostgreSQL 14 or higher

## 5. Production Environment Configuration

The application is designed to be configured externally via environment variables to uphold 12-factor application principles.

### Backend Requirements (Hugging Face Spaces)
Ensure the following variables are injected into the production container (Space Settings -> Variables and secrets):
- `SPRING_DATASOURCE_URL`: The fully qualified PostgreSQL JDBC connection string.
- `DB_USERNAME`: Database privileged user.
- `DB_PASSWORD`: Corresponding privileged password.
- `JWT_SECRET`: A cryptographic secret key (minimum 256-bit) utilized for HMAC signing.
- `CORS_ORIGINS`: Defines the allowed frontend hosts (e.g., `https://gym-management-system-blond.vercel.app`).

*Note: The backend utilizes Spring Boot's `ddl-auto: update` configuration in the primary production profile to dynamically ensure database schema correctness upon deployment.*

### Frontend Requirements (Vercel)
No variables are required. To use another backend, for example during local development, set:
- `VITE_API_BASE`: The backend URL including the base path (for example `http://localhost:9999/api`). Defaults to `https://shivam9188-gym-backend.hf.space/api`.

## 6. Local Build Instructions

**Frontend Execution:**
```bash
cd gym-frontend
npm install
npm run build
# The optimized production build is generated in gym-frontend/dist/
```

**Backend Execution:**
```bash
cd gym-backend
./mvnw clean package
# The executable JAR is initialized in gym-backend/target/
java -jar target/GymManagementSystem-0.0.1-SNAPSHOT.jar
```
