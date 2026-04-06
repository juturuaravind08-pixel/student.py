# TutorConnect

TutorConnect is a full-stack online volunteer tutor platform built with React, Node.js, Express, and MongoDB.

## Features

- Student and tutor registration
- JWT authentication
- Tutor matching by subject and availability
- Session booking system
- Profile management
- Rating and feedback for tutors
- Responsive UI for mobile and desktop

## Folder structure

- `backend/` - Express API server
- `frontend/` - React app
- `backend/models/` - Mongoose data models
- `backend/routes/` - API endpoints
- `backend/middleware/` - authentication middleware

## Setup

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```
3. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env`
   - Add your MongoDB URI and JWT secret
   - Example values:
     - `MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/tutorconnect?retryWrites=true&w=majority`
     - `JWT_SECRET=ReplaceThisWithASecretKey`

4. Start the backend:
   ```bash
   cd backend
   npm run dev
   ```
6. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

## VS Code Tasks

Use the tasks in `.vscode/tasks.json` to run the backend and frontend servers directly from VS Code.

## Notes

- The backend runs on `http://localhost:5000`
- The frontend runs on `http://localhost:5173`
