# VedhaAI Web-Based Business Management Application

A full-stack modern Web-Based Business Management System built using the MERN stack (MongoDB, Express.js, React.js, Node.js). This project provides a centralized platform to manage online inquiries, business records, and customer relationships.

## Features

- **Dashboard:** Overview of total users, inquiries, and records with recent activity feeds.
- **User Management:** Full CRUD capabilities for tracking clients, partners, and team members.
- **Inquiries/Submissions:** Interface for handling contact forms, filtering by status and category.
- **Records Management:** Secure tracking of projects, contracts, and invoices.
- **Premium UI:** Custom dark-navy aesthetic, glassmorphism elements, responsive sidebars, and micro-animations.

## Technology Stack

- **Frontend:** React.js + Vite, Vanilla CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (via Mongoose)

## Getting Started

### 1. Backend Setup

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment Variables:
   - Ensure MongoDB is running locally on port 27017 or update the `MONGO_URI` in `backend/.env`.
4. Start the server:
   ```bash
   npm start
   ```

### 2. Frontend Setup

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser (usually http://localhost:5173).

## Documentation

The project includes all layers described in the business requirements: Frontend (React), Backend (Express API routes), Database (MongoDB Models), and structured data flow.
