# Lecture Scheduling System

A full-stack web application designed to simplify academic lecture scheduling and management. The system provides separate Admin and Instructor panels, allowing administrators to manage courses, batches, instructors, and lecture schedules while instructors can view their assigned lectures.

The application includes scheduling conflict validation to ensure that an instructor cannot be assigned to multiple lectures on the same date.

## Features

### Admin Panel
- Admin authentication and role-based access.
- View and manage instructors.
- Add, update, and delete instructor accounts.
- Create and manage courses.
- Add multiple batches under a single course.
- Assign instructors to specific lectures.
- Schedule lectures with dates and time slots.
- View and manage all scheduled lectures.
- Search and filter courses, instructors, and lectures.
- Prevent duplicate instructor assignments on the same date.

### Instructor Panel
- Secure instructor login.
- Personalized instructor dashboard.
- View all assigned lectures.
- View course and batch details.
- Check lecture dates and timings.
- View upcoming and completed lectures.
- Access personal profile information.

### Scheduling Validation
- An instructor can be assigned only one active lecture per calendar date.
- Prevents assigning the same instructor to multiple courses on the same date.
- Validates instructor availability before scheduling.
- Checks scheduling conflicts when updating lectures.
- Cancelled lectures no longer block an instructor's availability.
- Backend validation ensures scheduling rules cannot be bypassed through frontend requests.

## Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Context API
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- dotenv

## Project Structure

```text
Lecture-Scheduling-System/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── context/
│       ├── services/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/Lecture-Scheduling-System.git

cd Lecture-Scheduling-System
```

### 2. Setup Backend

```bash
cd server

npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client

npm install
```

Create a `.env` file inside the client directory:

```env
VITE_API_URL=https://chorons.onrender.com
```

Start the frontend:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## Application Modules

| Module | Description |
|---|---|
| Authentication | Secure login and role-based access |
| Instructor Management | Manage instructor accounts |
| Course Management | Create and manage courses |
| Batch Management | Add multiple batches to courses |
| Lecture Scheduling | Assign instructors and schedule lectures |
| Instructor Dashboard | View assigned lecture schedules |

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | User login |
| GET | `/api/admin/instructors` | Get all instructors |
| POST | `/api/admin/instructors` | Add instructor |
| GET | `/api/admin/courses` | Get all courses |
| POST | `/api/admin/courses` | Create course |
| POST | `/api/admin/courses/:courseId/batches` | Add batch |
| GET | `/api/admin/lectures` | Get all lectures |
| POST | `/api/admin/lectures` | Schedule lecture |
| PUT | `/api/admin/lectures/:id` | Update lecture |
| PATCH | `/api/admin/lectures/:id/cancel` | Cancel lecture |
| GET | `/api/instructor/lectures` | Get assigned lectures |
| GET | `/api/instructor/profile` | Get instructor profile |

## Scheduling Conflict Example

Suppose an administrator assigns:

- Instructor: Rahul
- Course: React.js
- Batch: Batch A
- Date: 1 January 2027

If the administrator attempts to assign Rahul to another lecture on the same date, the system rejects the request.

Example response:

```json
{
  "success": false,
  "message": "This instructor is already assigned to another lecture on this date."
}
```

The backend performs this validation to maintain schedule consistency.

## Future Improvements

- Interactive calendar-based scheduling.
- Automated instructor availability suggestions.
- Email notifications for newly assigned lectures.
- Lecture reminders.
- Advanced scheduling and reporting.

## License

This project is developed for educational and learning purposes.

---

**Lecture Scheduling System**  
Simplifying academic scheduling through efficient management and automated conflict prevention.
