Workforce Optimization System

Digital Attendance & Workforce Management for small and medium manufacturing units

A full-stack MERN web application that brings employee records, attendance, skills, leave and performance scoring into one place, with separate access for Admins, Managers and Employees.

Major Project · Group G4

Features
Module	What it does
Role-based login	Login with email or Employee ID. JWT authentication, bcrypt-hashed passwords, three roles: Admin, Manager, Employee
Dashboard	Live workforce stats: headcount, attendance today, pending leaves, charts
Employee Management	Admin can add, edit, deactivate and delete employees (department, designation, shift, contact)
Attendance	Employees clock in / clock out; Managers see who is available today, view history and reports, and can mark attendance manually
Skill Matrix	Central skills catalog with proficiency levels (Beginner / Intermediate / Expert) and a matrix view to find the right worker for a station
Leave Management	Employees apply for leave; Managers and Admins approve or reject
Performance Scoring	Automatic score out of 10 from attendance and multi-skilling, plus manager reviews and a personal scorecard
Shifts	Morning (08:00–16:00), Evening (16:00–00:00) and Night (00:00–08:00)
Who can do what
Action	Admin	Manager	Employee
View dashboard & own profile	✅	✅	✅
Clock in / out, apply for leave	✅	✅	✅
See team availability & attendance reports	✅	✅	—
Approve / reject leave, write performance reviews	✅	✅	—
Add / edit / delete employees and skills catalog	✅	—	—
Performance Score Logic

1. Attendance Score (out of 10) Present = 1 · Late = 0.75 · Half-Day = 0.5 · Absent = 0. Approved leave is not counted against the employee. Attendance Score = (points earned ÷ days counted) × 10

2. Multi-Skill Score (out of 10)

Proficiency marks (max 8): Beginner = 1, Intermediate = 2, Expert = 3 → min(total, 9) ÷ 9 × 8
Multi-skill bonus (max 2): +1 for each extra skill category beyond the first

3. Overall Score = Attendance × 60% + Skill × 40%

Score	Rating
9.0 +	⭐⭐⭐⭐⭐ Outstanding
7.5 +	⭐⭐⭐⭐ Very Good
6.0 +	⭐⭐⭐ Good
4.0 +	⭐⭐ Needs Improvement
below 4	⭐ Poor
Tech Stack
Layer	Technology
Frontend	React 19, Vite, Tailwind CSS 4, React Router 7, Recharts, Lucide icons, Axios
Backend	Node.js, Express
Database	MongoDB Atlas with Mongoose (falls back to an in-memory MongoDB for local demos)
Security	JWT tokens, bcryptjs password hashing, role-based middleware
Project Structure
neww/
├── client/client/            # React frontend (Vite, port 3000)
│   └── src/
│       ├── api/axios.js      # API client with JWT interceptor
│       ├── context/          # AuthContext (login state)
│       ├── components/       # Navbar, Sidebar, StatCard, ClockWidget, Modal...
│       └── pages/            # Dashboard, Employees, Attendance, SkillMatrix,
│                             # Leaves, Performance, PerformanceScore, Profile, Login
└── server/                   # Express backend (port 5000)
    ├── config/db.js          # MongoDB connection
    ├── controllers/          # Business logic per module
    ├── middleware/           # JWT auth + role checks
    ├── models/               # User, Attendance, Skill, Leave, Performance, Otp
    ├── routes/               # REST API routes
    ├── utils/scoring.js      # Performance scoring formula
    ├── seed.js               # Demo data
    └── resetPasswords.js     # Resets demo account passwords
Getting Started
Prerequisites
Node.js 18 or newer
A MongoDB Atlas cluster (free tier is enough), or nothing at all for a quick in-memory demo
1. Clone
bash
git clone https://github.com/YOUR-USERNAME/workforce-optimization-system.git
cd workforce-optimization-system
2. Backend
bash
cd server
npm install

Create a file named .env inside server/:

env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/manpower_db
JWT_SECRET=replace_with_a_long_random_string
PORT=5000

Start it:

bash
npm run dev

On first run with an empty database, demo data is seeded automatically.

3. Frontend (new terminal)
bash
cd client/client
npm install
npm run dev

Open http://localhost:3000

Demo accounts
Role	Email	Password
Admin	admin@manpower.com	password123
Manager	manager@manpower.com	password123
Employee	employee@manpower.com	password123

You can also log in with the Employee ID (e.g. EMP-1001).

API Overview

All routes are under /api and, except login, need a Bearer token.

Area	Endpoints
Auth	POST /auth/login · GET /auth/me · PUT /auth/profile
Employees	GET /employees · GET /employees/:id · POST / PUT / DELETE (Admin)
Attendance	POST /attendance/clock-in · POST /attendance/clock-out · GET /attendance/today · GET /attendance/history · GET /attendance/availability · GET /attendance/report · POST /attendance/admin-mark
Skills	GET /skills/catalog · GET /skills/matrix · catalog POST / PUT / DELETE (Admin)
Leaves	GET /leaves · POST /leaves · PUT /leaves/:id/status
Performance	GET /performance/scorecard · GET /performance/history · GET /performance/team · GET /performance/daily · GET /performance/metrics/:employeeId · POST /performance/review · PUT /performance/review/:id
Dashboard	GET /dashboard/stats
Useful Commands
Command (in server/)	Purpose
npm run dev	Start backend with auto-restart
node resetPasswords.js	Reset demo accounts to password123
node resetPasswords.js --all	Reset every user's password
npm run seed	⚠️ Wipe the database and reload demo data
Future Scope
QR-code based attendance
Station-wise manpower allocation
4M change management (Man, Machine, Material, Method)
Check sheets and tool-life tracking
Production KPI dashboards
Email OTP self-registration
Team

MEMBER 1 :- GURSIMRAN KAUR
MEMBER 2 :- ATUL KUMAR
MEMBER 3 :- DALJEET KAUR

License
Developed for academic purposes.
