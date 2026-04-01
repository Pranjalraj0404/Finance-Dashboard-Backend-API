# Finance Dashboard Backend API

A production-grade backend system for a Finance Dashboard with Role-Based Access Control (RBAC), built using Node.js, Express, MongoDB, and Mongoose.

This project demonstrates real-world backend engineering practices including secure authentication, access control, data aggregation, and scalable architecture.

---

## Features

* JWT-based Authentication and Authorization
* Role-Based Access Control (VIEWER, ANALYST, ADMIN)
* Financial Records Management (CRUD, filtering, pagination)
* Dashboard Analytics (aggregations and trends)
* Clean Architecture (Controller → Service → Model)
* Input Validation using Zod
* Centralized Error Handling
* Rate Limiting and Security (Helmet, CORS)
* Swagger API Documentation
* Soft Delete Support

---

## Architecture

```
src/
 ├── config/          # Environment, DB, logger, Swagger
 ├── middleware/      # Auth, RBAC, validation, error handling
 ├── models/          # Mongoose schemas
 ├── modules/         # Feature modules (auth, user, record, dashboard)
 ├── utils/           # Helpers (ApiError, ApiResponse)
 ├── scripts/         # Seeder
 ├── app.js           # Express setup
 └── server.js        # Entry point
```

### Design Principles

* Separation of Concerns: Controllers handle HTTP, services handle business logic
* Data Ownership Enforcement: Non-admin users can only access their own data
* Soft Deletes: Preserves historical data
* Validation at Edge: Zod prevents invalid input from reaching services
* Scalable RBAC: Middleware-based permission enforcement

---

## RBAC (Role-Based Access Control)

| Role    | Dashboard | Read Records | Modify Records | User Management |
| ------- | --------- | ------------ | -------------- | --------------- |
| VIEWER  | Own       | No           | No             | No              |
| ANALYST | Own       | Own          | No             | No              |
| ADMIN   | All       | All          | CRUD           | Full            |

Implementation:

* Middleware: `authenticate → authorizeRoles(...)`
* Additional ownership checks inside services

---

## API Endpoints

### Authentication

| Method | Endpoint             | Description           |
| ------ | -------------------- | --------------------- |
| POST   | `/api/auth/register` | Register new user     |
| POST   | `/api/auth/login`    | Login and receive JWT |

---

### Users (ADMIN only)

| Method | Endpoint         | Description            |
| ------ | ---------------- | ---------------------- |
| GET    | `/api/users`     | List users (paginated) |
| GET    | `/api/users/:id` | Get user               |
| PATCH  | `/api/users/:id` | Update role or status  |

---

### Financial Records

| Method | Endpoint           | Roles          | Description   |
| ------ | ------------------ | -------------- | ------------- |
| POST   | `/api/records`     | ADMIN          | Create record |
| GET    | `/api/records`     | ANALYST, ADMIN | List records  |
| GET    | `/api/records/:id` | ANALYST, ADMIN | Get record    |
| PUT    | `/api/records/:id` | ADMIN          | Update record |
| DELETE | `/api/records/:id` | ADMIN          | Soft delete   |

Filters example:

```bash
/api/records?type=INCOME&category=Food&startDate=2025-01-01&endDate=2025-12-31&page=1&limit=10
```

---

### Dashboard

| Method | Endpoint                 | Roles | Description       |
| ------ | ------------------------ | ----- | ----------------- |
| GET    | `/api/dashboard/summary` | ALL   | Financial summary |
| GET    | `/api/dashboard/trends`  | ALL   | Monthly trends    |

---

## Sample Response

```json
{
  "success": true,
  "message": "Dashboard summary retrieved",
  "data": {
    "totalIncome": 45230.50,
    "totalExpense": 28150.75,
    "netBalance": 17079.75,
    "averageTransactionValue": 1223.02,
    "topSpendingCategories": [
      { "category": "Rent", "total": 8500 }
    ]
  }
}
```

---

## Setup

### Prerequisites

* Node.js >= 18
* MongoDB (local or Atlas)

### Installation

```bash
git clone <repo-url>
cd finance-dashboard
npm install

cp .env.example .env
# Add MongoDB URI and JWT secret

npm run seed
npm run dev
```

---

## Environment Variables

| Variable       | Description               |
| -------------- | ------------------------- |
| PORT           | Server port               |
| MONGODB_URI    | MongoDB connection string |
| JWT_SECRET     | JWT signing key           |
| JWT_EXPIRES_IN | Token expiry              |

---

## Seeded Users

| Email                                             | Password    | Role    |
| ------------------------------------------------- | ----------- | ------- |
| [admin@finance.com](mailto:admin@finance.com)     | password123 | ADMIN   |
| [analyst@finance.com](mailto:analyst@finance.com) | password123 | ANALYST |
| [viewer@finance.com](mailto:viewer@finance.com)   | password123 | VIEWER  |

---

## Security

* JWT Authentication
* bcrypt password hashing
* Rate limiting
* Helmet security headers
* Input validation using Zod
* No sensitive data exposure

---

## Design Decisions

* RBAC implemented using middleware for scalability
* MongoDB aggregation pipelines used for efficient analytics
* Validation handled at request layer using Zod
* Ownership enforced at service layer
* Soft deletes used to preserve historical data

---

## Assumptions

* Users are assigned VIEWER role by default
* Only ADMIN can modify records
* Deleted records are excluded from queries
* Dashboard respects user-level data ownership

---

## API Documentation

Available at:

```bash
/api-docs
```
