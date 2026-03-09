# Campus Booking System

## 🎯 Overview
The Campus Booking System is a full-stack web application designed for students, faculty, and administrators to easily reserve and manage college resources such as study rooms, auditoriums, projectors, and sports facilities. 

## 🚀 Key Features
- **Centralized Booking Dashboard**: View availability of rooms/equipment in real-time.
- **Secure Authentication**: Register and log in securely to manage personal reservations.
- **Admin Privileges**: Review, approve, or reject booking requests based on availability and priority policies.
- **Responsive UI**: Web interface accessible across desktop and mobile devices.

## 🛠️ Technology Stack
- **Frontend**: React.js (Component-based UI)
- **Backend**: Node.js & Express.js (RESTful API architecture)
- **Database**: MongoDB (Mongoose ORM for structured data models)

## 💻 How to Run

### Backend API Configuration
1. Navigate to the `backend` directory.
   ```bash
   cd backend
   npm install
   ```
2. Create standard environment variables if missing (such as `MONGO_URI` or `JWT_SECRET`) within `.env`.
3. Start the Express server:
   ```bash
   npm run dev
   # Server connects to MongoDB and runs, usually on port 5000
   ```

### Frontend Application
1. Open a new terminal and navigate to the `frontend` directory.
   ```bash
   cd frontend
   npm install
   ```
2. Launch the React development server:
   ```bash
   npm start
   # Open browser to http://localhost:3000
   ```
