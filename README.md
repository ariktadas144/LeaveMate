# LeaveMate — Employee Leave Management System

A full-stack web application for managing employee leave requests, built with **Vue.js 3** + **Tailwind CSS** on the frontend and **Node.js/Express** on the backend, using **MongoDB Atlas** as the database.

---

## Features

### Employee
- Sign up and log in with JWT authentication
- Apply for leave (leave type, start date, end date, reason)
- View all their leave applications with status (Pending / Approved / Rejected)
- See employer review notes on rejected applications

### Employer
- Sign up and log in with JWT authentication
- View all employee leave requests with filtering by status
- Approve or reject leave applications with an optional review note
- Dashboard with organization-wide stats

### Security & Architecture
- **JWT-based authentication** with 7-day expiry
- **Role-based access control** — routes and API endpoints are strictly separated for employees vs employers
- **Input validation** on both client (Vue) and server (Express + Mongoose)
- **Environment variables** for all sensitive configuration

---

## Tech Stack

| Layer     | Technology                                              |
|-----------|---------------------------------------------------------|
| Frontend  | Vue.js 3 (Composition API), Tailwind CSS, Pinia, Vue Router |
| Backend   | Node.js, Express.js                                     |
| Database  | MongoDB Atlas (via Mongoose)                            |
| Auth      | JSON Web Tokens (JWT), bcryptjs                         |

---

## Project Structure

```
LeaveMate/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # MongoDB Atlas connection
│   │   ├── controllers/
│   │   │   ├── auth.controller.js  # Register, Login, GetMe
│   │   │   └── leave.controller.js # Leave CRUD + review + stats
│   │   ├── middleware/
│   │   │   └── auth.middleware.js  # JWT protect + role authorize
│   │   ├── models/
│   │   │   ├── user.model.js       # User schema (bcrypt hashing)
│   │   │   └── leave.model.js      # Leave schema (auto totalDays)
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   └── leave.routes.js
│   │   ├── app.js                  # Express app setup
│   │   └── server.js               # Entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── assets/
    │   │   └── main.css            # Tailwind + reusable component styles
    │   ├── components/
    │   │   ├── AppLayout.vue       # Shared navbar + layout wrapper
    │   │   └── StatusBadge.vue     # Leave status badge (color-coded)
    │   ├── router/
    │   │   └── index.js            # Vue Router with auth & role guards
    │   ├── services/
    │   │   ├── api.js              # Axios instance with JWT interceptor
    │   │   └── index.js            # Auth & Leave service methods
    │   ├── stores/
    │   │   ├── auth.js             # Pinia auth store (persisted)
    │   │   └── leave.js            # Pinia leave store
    │   ├── views/
    │   │   ├── LoginView.vue
    │   │   ├── RegisterView.vue
    │   │   ├── NotFoundView.vue
    │   │   ├── employee/
    │   │   │   ├── DashboardView.vue
    │   │   │   ├── ApplyLeaveView.vue
    │   │   │   └── MyLeavesView.vue
    │   │   └── employer/
    │   │       ├── DashboardView.vue
    │   │       └── AllLeavesView.vue
    │   ├── App.vue
    │   └── main.js
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── package.json
```

---

## Setup & Installation

### Prerequisites
- **Node.js** v18 or higher
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account with a free cluster

---

### 1. Clone the Repository

```bash
git clone <repo-url>
cd LeaveMate
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

**Create your `.env` file:**

```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/leavemate?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

> **Getting your MongoDB URI:**
> 1. Log in to [MongoDB Atlas](https://cloud.mongodb.com)
> 2. Create a free cluster (M0)
> 3. Under **Database Access**, create a user with read/write privileges
> 4. Under **Network Access**, add your IP (or `0.0.0.0/0` for development)
> 5. Click **Connect** → **Drivers** → copy the connection string
> 6. Replace `<username>`, `<password>`, and set the DB name to `leavemate`

**Start the backend:**

```bash
npm run dev     # Development (nodemon auto-restart)
npm start       # Production
```

API will be running at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

App will be running at: `http://localhost:5173`

> The Vite dev server proxies all `/api` requests to `http://localhost:5000`, so no extra frontend config is needed for local development.

---

## API Reference

### Authentication

| Method | Endpoint             | Description               | Auth |
|--------|----------------------|---------------------------|------|
| POST   | `/api/auth/register` | Register a new user       | No   |
| POST   | `/api/auth/login`    | Login and receive JWT     | No   |
| GET    | `/api/auth/me`       | Get current user profile  | Yes  |

**Register / Login Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "employee",
  "department": "Engineering"
}
```

**Success Response:**
```json
{
  "success": true,
  "token": "<jwt_token>",
  "user": { "id": "...", "name": "Jane Smith", "email": "...", "role": "employee" }
}
```

---

### Leaves

All leave endpoints require the header: `Authorization: Bearer <token>`

| Method | Endpoint                  | Description                      | Role     |
|--------|---------------------------|----------------------------------|----------|
| POST   | `/api/leaves`             | Submit a leave application       | Employee |
| GET    | `/api/leaves/my`          | Get own leave history            | Employee |
| GET    | `/api/leaves`             | Get all employees' leaves        | Employer |
| GET    | `/api/leaves/stats`       | Get organisation-wide stats      | Employer |
| GET    | `/api/leaves/:id`         | Get a single leave detail        | Both     |
| PATCH  | `/api/leaves/:id/review`  | Approve or reject a leave        | Employer |

**Apply Leave:**
```json
{
  "leaveType": "Annual",
  "startDate": "2026-04-10",
  "endDate": "2026-04-14",
  "reason": "Annual family vacation planned in advance"
}
```

**Review Leave:**
```json
{
  "status": "Approved",
  "reviewNote": "Approved. Enjoy your break!"
}
```

**Filter leaves by status:** `GET /api/leaves?status=Pending`

---

## Validation Rules

| Field       | Rules                                                           |
|-------------|----------------------------------------------------------------|
| Name        | Required, 2–100 characters                                      |
| Email       | Required, valid email format, must be unique                    |
| Password    | Required, minimum 6 characters (stored with bcrypt hash)        |
| Role        | Required — `employee` or `employer`                             |
| Leave Type  | Required — Annual, Sick, Casual, Maternity, Paternity, Unpaid, Other |
| Start Date  | Required, cannot be in the past                                 |
| End Date    | Required, must be on or after start date                        |
| Reason      | Required, 10–500 characters                                     |
| Review Note | Optional, max 300 characters                                    |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable         | Description                               | Example / Default            |
|------------------|-------------------------------------------|------------------------------|
| `PORT`           | Server port                               | `5000`                       |
| `MONGODB_URI`    | MongoDB Atlas connection string           | `mongodb+srv://...`          |
| `JWT_SECRET`     | Secret key used to sign JWTs             | Long random string           |
| `JWT_EXPIRES_IN` | JWT token lifetime                        | `7d`                         |
| `NODE_ENV`       | Environment mode                          | `development` / `production` |
| `FRONTEND_URL`   | Allowed CORS origin                       | `http://localhost:5173`      |

---

## Deployment

### Backend

1. Set all environment variables on your hosting provider (Railway, Render, Heroku, etc.)
2. Set `NODE_ENV=production`
3. Set `FRONTEND_URL` to your deployed frontend URL
4. Start with `npm start`

### Frontend

```bash
npm run build
```

Deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, etc.).

> When deploying separately, update `vite.config.js` proxy target or set the API base URL directly in `src/services/api.js`.

---

## License

MIT
