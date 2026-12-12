# Lecture Scheduling System — Backend API

A modular, scalable REST API for a **Lecture Scheduling System** built with **Node.js, Express.js, and MongoDB (Mongoose)** using ES Modules (`import`/`export`).

## 1. Project Overview

The system supports two user roles with JWT-based authentication and role-based access control:

- **Admin:** Manages instructors, courses, batches, and lecture schedules.
- **Instructor:** Views lectures assigned strictly to their own authenticated account and views their profile.

**Core Business Rule:** An instructor can be assigned to **at most one active lecture per calendar date**, regardless of course, batch, or non-overlapping time slots. This rule is enforced atomically at both the application transaction level and the MongoDB index level.

---

## 2. Technology Stack

- **Runtime:** Node.js (v22+)
- **Framework:** Express.js v5
- **Database & ODM:** MongoDB + Mongoose v9
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`
- **Validation:** `express-validator`
- **Configuration & Security:** `dotenv`, `cors`

---

## 3. Project Structure

```text
Server/
├── config/
│   ├── db.js                  # MongoDB connection setup
│   └── env.js                 # Environment variable loader
├── controllers/
│   ├── authController.js      # Login & current user endpoints
│   ├── instructorController.js# Admin instructor CRUD + instructor self endpoints
│   ├── courseController.js    # Course CRUD + safe transactional deletion
│   ├── batchController.js     # Batch CRUD under courses
│   └── lectureController.js   # Lecture scheduling, conflict checks, cancellation
├── middleware/
│   ├── authMiddleware.js      # JWT verification (Bearer token)
│   ├── roleMiddleware.js      # Role-based access guard
│   ├── validateMiddleware.js  # express-validator error formatter
│   └── errorMiddleware.js     # 404 & centralized error handler
├── models/
│   ├── User.js                # Admin & Instructor accounts (bcrypt pre-save hook)
│   ├── Course.js              # Courses created by Admin
│   ├── Batch.js               # Course batches (unique name per course)
│   └── Lecture.js             # Scheduled sessions + partial unique slot index
├── routes/
│   ├── authRoutes.js
│   ├── instructorRoutes.js
│   ├── courseRoutes.js
│   ├── batchRoutes.js
│   └── lectureRoutes.js
├── seed/
│   └── seed.js                # Local development seed script
├── tests/
│   └── lectureScheduling.test.js # Automated integration & concurrency tests
├── utils/
│   ├── ApiError.js
│   ├── dateTime.js            # UTC date normalization & 24h time validation
│   └── generateToken.js
├── .env.example
├── app.js
├── server.js
├── package.json
├── postman_collection.json
└── README.md
```

---

## 4. Installation & Setup

### Prerequisites

- Node.js v18+ (tested with v22.14.0)
- MongoDB **Replica Set** (MongoDB Atlas or a local MongoDB instance initialized as a replica set via `rs.initiate()`)

> **Why a Replica Set is Required:** Lecture creation, lecture updates, lecture cancellation, and cascading course deletion use **MongoDB multi-document ACID transactions** (`session.startTransaction()`). MongoDB requires a replica set (all MongoDB Atlas clusters provide this out of the box) to execute transactions.

### Install Dependencies

```bash
cd Server
npm install
```

### Environment Variables

Copy `.env.example` to `.env` inside `Server/` and configure your values:

```env
PORT=5000
MONGODB_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,https://chorons.vercel.app
```

> Note: `Server/config/env.js` loads `Server/.env` first and falls back to the workspace root `.env` without overwriting existing keys. Never commit real credentials or secrets.

### Start the Server

```bash
# Production start
npm start

# Development with auto-reload (nodemon)
npm run dev
```

The server listens on `https://chorons.onrender.com` (or `PORT` from `.env`) and initializes all Mongoose unique/partial indexes before accepting requests.

---

## 5. Seed Data (Local Development)

Run the seed script to reset collections and insert:
- **1 Admin account**
- **5 Instructor accounts**
- **3 Sample courses**
- **6 Sample batches** (2 per course)

```bash
npm run seed
```

### Sample Development Credentials

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| Admin | System Admin | `admin@chorons.dev` | `Admin@1234` |
| Instructor | Rahul Sharma | `rahul@chorons.dev` | `Instructor@123` |
| Instructor | Priya Nair | `priya@chorons.dev` | `Instructor@123` |
| Instructor | Arjun Mehta | `arjun@chorons.dev` | `Instructor@123` |
| Instructor | Sneha Verma | `sneha@chorons.dev` | `Instructor@123` |
| Instructor | Vikram Rao | `vikram@chorons.dev` | `Instructor@123` |

*(For local development only; change credentials before any deployment.)*

---

## 6. Scheduling Conflict Rules & Concurrency Protection

1. **One Lecture Per Instructor Per Calendar Date:**
   - An instructor cannot hold two active (`scheduled` or `completed`) lectures on the same calendar date, even across different courses/batches or non-overlapping hours.
2. **Timezone-Safe UTC Date Normalization:**
   - Incoming `date` values (`YYYY-MM-DD` or ISO-8601 strings) are validated against real calendar dates and normalized to UTC midnight (`YYYY-MM-DDT00:00:00.000Z`) alongside a canonical `dateKey` (`"YYYY-MM-DD"`).
3. **Cancelled Lectures:**
   - Cancelling a lecture sets `status: "cancelled"` and `isActive: false`, releasing that instructor's date slot so another lecture can be scheduled on that date.
4. **Atomic Concurrency Guarantee:**
   - Every create/update runs inside a **MongoDB transaction** (`mongoose.startSession()` + `session.startTransaction()`).
   - `Lecture` defines a **partial unique index**:
     ```js
     { instructor: 1, dateKey: 1 },
     { unique: true, partialFilterExpression: { isActive: true } }
     ```
   - If two simultaneous requests attempt to schedule the same instructor on the same date, MongoDB guarantees only one transaction commits; the conflicting request is aborted and receives **HTTP 409 Conflict**:
     ```json
     {
       "success": false,
       "message": "This instructor is already assigned to another lecture on this date."
     }
     ```

---

## 7. Response Format & Status Codes

**Success Response:**
```json
{
  "success": true,
  "message": "Descriptive success message",
  "data": {}
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Descriptive error message"
}
```

| Status | Meaning |
| :--- | :--- |
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Validation error, malformed ObjectId, invalid date/time, or batch/course mismatch |
| `401` | Missing, invalid, or expired JWT |
| `403` | Authenticated user lacks required role or resource ownership |
| `404` | Resource not found |
| `409` | Scheduling conflict, duplicate email/batch, or deletion blocked by scheduled lectures |
| `500` | Internal server error |

---

## 8. API Endpoint Reference

All protected routes require header:
`Authorization: Bearer <jwt_token>`

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Login for Admin or Instructor |
| `POST` | `/api/auth/admin/login` | Public | Login restricted to `admin` role |
| `POST` | `/api/auth/instructor/login` | Public | Login restricted to `instructor` role |
| `GET` | `/api/auth/me` | Authenticated | Get currently logged-in user |

**Sample `POST /api/auth/login` Request:**
```json
{
  "email": "admin@chorons.dev",
  "password": "Admin@1234"
}
```

**Sample `200 OK` Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt_token>",
    "user": {
      "_id": "67a1b2c3d4e5f60718293a01",
      "name": "System Admin",
      "email": "admin@chorons.dev",
      "role": "admin",
      "profileImage": "..."
    }
  }
}
```

---

### Admin — Instructor Management (`/api/admin/instructors`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/instructors` | Admin | List all instructors (passwords excluded) |
| `POST` | `/api/admin/instructors` | Admin | Create an instructor account |
| `GET` | `/api/admin/instructors/:id` | Admin | Get instructor details |
| `PUT` | `/api/admin/instructors/:id` | Admin | Update instructor details |
| `DELETE` | `/api/admin/instructors/:id` | Admin | Delete instructor (blocked `409` if scheduled lectures exist) |

**Sample `POST /api/admin/instructors` Request:**
```json
{
  "name": "Ananya Gupta",
  "email": "ananya@chorons.dev",
  "password": "Password@123",
  "profileImage": "https://example.com/ananya.png"
}
```

---

### Admin — Course Management (`/api/admin/courses`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/courses` | Admin | Create a new course |
| `GET` | `/api/admin/courses` | Admin | Get all courses |
| `GET` | `/api/admin/courses/:id` | Admin | Get course details with associated `batches` |
| `PUT` | `/api/admin/courses/:id` | Admin | Update course details |
| `DELETE` | `/api/admin/courses/:id` | Admin | Delete course and associated batches (blocked `409` if scheduled lectures exist) |

**Sample `POST /api/admin/courses` Request:**
```json
{
  "name": "TypeScript Systems",
  "level": "Intermediate",
  "description": "Type-safe full-stack development with TypeScript.",
  "image": "https://placehold.co/600x400?text=TypeScript"
}
```

---

### Admin — Batch Management

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/courses/:courseId/batches` | Admin | Add a batch to an existing course |
| `GET` | `/api/admin/courses/:courseId/batches` | Admin | List all batches for a course |
| `PUT` | `/api/admin/batches/:batchId` | Admin | Update batch information |
| `DELETE` | `/api/admin/batches/:batchId` | Admin | Delete batch (blocked `409` if scheduled lectures exist) |

**Sample `POST /api/admin/courses/:courseId/batches` Request:**
```json
{
  "batchName": "TS Batch A",
  "description": "Morning cohort"
}
```

---

### Admin — Lecture Scheduling (`/api/admin/lectures`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/lectures` | Admin | Schedule a lecture (with atomic conflict check) |
| `GET` | `/api/admin/lectures` | Admin | List lectures (supports `?date=`, `?course=`, `?instructor=`, `?status=`) |
| `GET` | `/api/admin/lectures/:id` | Admin | Get single lecture details |
| `PUT` | `/api/admin/lectures/:id` | Admin | Update lecture & revalidate conflicts |
| `PATCH` | `/api/admin/lectures/:id/cancel` | Admin | Cancel lecture & free instructor date slot |
| `DELETE` | `/api/admin/lectures/:id` | Admin | Delete a lecture |

**Sample `POST /api/admin/lectures` Request:**
```json
{
  "courseId": "67a1b2c3d4e5f60718293b01",
  "batchId": "67a1b2c3d4e5f60718293c01",
  "instructorId": "67a1b2c3d4e5f60718293a02",
  "date": "2027-01-01",
  "startTime": "09:00",
  "endTime": "11:00"
}
```

**Sample `201 Created` Response:**
```json
{
  "success": true,
  "message": "Lecture scheduled successfully",
  "data": {
    "_id": "67a1b2c3d4e5f60718293d01",
    "course": {
      "_id": "67a1b2c3d4e5f60718293b01",
      "name": "React.js Frontend Mastery",
      "level": "Intermediate",
      "image": "https://placehold.co/600x400?text=React+Mastery"
    },
    "batch": {
      "_id": "67a1b2c3d4e5f60718293c01",
      "batchName": "React Batch A",
      "description": "Weekday morning cohort (09:00 - 11:00)"
    },
    "instructor": {
      "_id": "67a1b2c3d4e5f60718293a02",
      "name": "Rahul Sharma",
      "email": "rahul@chorons.dev",
      "profileImage": "..."
    },
    "date": "2027-01-01T00:00:00.000Z",
    "startTime": "09:00",
    "endTime": "11:00",
    "status": "scheduled"
  }
}
```

**Sample `409 Conflict` Response (Duplicate Instructor Date):**
```json
{
  "success": false,
  "message": "This instructor is already assigned to another lecture on this date."
}
```

---

### Instructor APIs (`/api/instructor`)

> **Security:** The instructor's identity is always extracted from the verified JWT (`req.user._id`). Query parameters or request body IDs cannot override whose lectures are returned.

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/instructor/lectures` | Instructor | List own lectures sorted by `date` ascending |
| `GET` | `/api/instructor/lectures/:id` | Instructor | View own lecture details (`403` if assigned to another instructor) |
| `GET` | `/api/instructor/profile` | Instructor | Get authenticated instructor's profile |

---

## 9. Testing with Postman & Automated Tests

### Option A: Postman

1. Import `Server/postman_collection.json` into Postman.
2. Start the server (`npm run dev` or `npm start`) and run `npm run seed`.
3. Set collection variable `baseUrl` to `https://chorons.onrender.com`.
4. Run **Auth -> Admin Login** (automatically saves `adminToken` in collection variables) and **Auth -> Instructor Login** (saves `instructorToken`).
5. Verify the key test scenarios:
   - Create course -> Add multiple batches -> Create instructor -> Schedule lecture (`201`).
   - Attempt to schedule the same instructor on the same date for a different course/batch (`409 Conflict`).
   - Schedule a second instructor on the same date (`201`), and the first instructor on another date (`201`).
   - Login as Instructor A and fetch `/api/instructor/lectures` and `/api/instructor/lectures/<instructor_b_lecture_id>` (`403 Forbidden`).
   - Update a lecture to a conflicting date (`409`), then cancel the blocking lecture (`PATCH .../cancel`) and verify re-scheduling succeeds (`201`).
   - Use Postman **Collection Runner** with 2+ parallel iterations on `POST /api/admin/lectures` for the same instructor and date to verify only one succeeds.

### Option B: Automated Integration & Concurrency Test Suite

Run the built-in Node test suite covering all 11 scenarios (including 5 simultaneous `Promise.all` requests and concurrent `PUT` updates):

```bash
npm test
npm run seed   # Restore clean seed data afterwards
```
