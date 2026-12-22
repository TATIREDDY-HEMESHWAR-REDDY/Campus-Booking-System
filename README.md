# Campus Booking System

A MERN application for booking campus facilities (study rooms, courts, hostel gyms) by the hour. Students pick a facility, a day and a free slot. The staff member in charge of that facility approves or rejects the request.

![Booking page with a requested slot](docs/booking.jpg)

## Features

- **Slot grid:** a 7-day view of every slot, marked free, taken, yours or already started
- **Requests:** students send a booking request, track it under My bookings, and can cancel it until the slot starts
- **Staff inbox:** each staff member sees requests for their own facility only, and can approve or reject with a reason the student sees
- **Hostel facilities:** students only see and book facilities open to their hostel block, plus shared ones
- **Admin:** admins add facilities and create staff accounts (API)

## Booking rules (enforced on the server)

| Rule | Detail |
|---|---|
| No double booking | A partial unique index allows one active booking per facility, date and slot, so two students clicking at the same moment can't both get it |
| Freed slots | Rejecting or cancelling a booking releases the slot straight away |
| Booking window | Today up to 14 days ahead; slots that have already started can't be booked |
| Fair use | At most 3 upcoming bookings per student |
| Valid slots only | Only the facility's own slots and real calendar dates are accepted |

All of these can be changed in `.env` (`BOOKING_WINDOW_DAYS`, `MAX_ACTIVE_BOOKINGS`, `CAMPUS_TZ`).

## Security

- Every facility and booking endpoint requires a JWT
- Public sign-up always creates a student, and staff accounts can only be created by an admin
- Students only see and cancel their own bookings. Anyone else's booking ID returns 404 (no IDOR)
- Staff can only see and decide requests for the facility they are assigned to
- Login gives the same error for an unknown email and a wrong password, and auth routes are rate-limited
- The app checks the logged-in user with the server (`/api/auth/me`) instead of trusting a decoded token in the browser

## Tech stack

- **Frontend:** React 19, React Router, Vite, Tailwind CSS, Axios
- **Backend:** Node.js, Express, Mongoose (MongoDB), JWT, bcrypt
- **Tests:** Jest, Supertest, mongodb-memory-server

## Running it

### Quick demo (no MongoDB needed)

```bash
cd backend
npm install
npm run demo        # API on http://localhost:5000 with an in-memory database
```

```bash
cd frontend
npm install
npm run dev         # http://localhost:5173
```

Demo accounts (password `Demo@12345`):

| Email | Role |
|---|---|
| `arjun@demo.test` | Student, boys hostel |
| `priya@demo.test` | Student, girls hostel |
| `sports.staff@demo.test` | Staff, Badminton Court A |
| `library.staff@demo.test` | Staff, Library Study Room 1 |
| `admin@demo.test` | Admin |

### With your own MongoDB

```bash
cd backend
cp .env.example .env   # set MONGO_URI and JWT_SECRET
npm install
npm run seed
npm run dev
```

The frontend reads the API address from `VITE_API_URL` (default `http://localhost:5000/api`).

## Tests

```bash
cd backend
npm test
```

17 tests cover sign-up and login, the booking rules (including simultaneous requests for the same slot), gender-restricted facilities, staff scoping, IDOR checks, admin-only actions and availability.

## API

| Method | Endpoint | Who |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Public (register creates a student) |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/facilities` | Logged in (students see their facilities) |
| GET | `/api/facilities/:id/availability?date=YYYY-MM-DD` | Logged in |
| POST | `/api/facilities` | Admin |
| POST | `/api/bookings` | Student |
| GET | `/api/bookings/mine` | Student |
| POST | `/api/bookings/:id/cancel` | The student who booked it |
| GET | `/api/bookings/manage?status=` | Staff (own facility) or admin |
| POST | `/api/bookings/:id/approve` · `/reject` (`reason` required) | Staff of that facility, or admin |
| POST | `/api/admin/staff` | Admin |
