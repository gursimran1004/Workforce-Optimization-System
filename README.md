Workforce Optimization System 

A web application for small and medium manufacturing units to manage their workforce in one place: employees, shifts, attendance, skills, leaves and performance. 

There are three types of users: Admin, Manager and Employee. Each one sees a different set of pages after logging in. 

1. Tech Stack:- 

Layer	Technology 

Frontend	              React 19, Vite, Tailwind CSS, React Router, Recharts, Lucide icons 

Backend	              Node.js, Express 

Database	              MongoDB Atlas (cloud) through Mongoose 

Login / Security            JWT tokens, passwords hashed with bcrypt, role-based access 

 

2. Folder Structure:- 

neww 

├── .gitignore 

├── README.md 

├── server                  ← Backend (API, port 5000) 

│   ├── .env                ← MongoDB connection string (you create this, never uploaded to GitHub) 

│   ├── index.js            ← Starts the server, connects the database, registers all routes 

│   ├── seed.js             ← Fills the database with demo data 

│   ├── config/db.js        ← Database connection 

│   ├── models/             ← Database tables: User, Attendance, Skill, Leave, Performance, Otp 

│   ├── controllers/        ← Logic for each feature (auth, employees, attendance, skills, leaves, dashboard, performance) 

│   ├── routes/             ← API URLs for each feature 

│   └── middleware/         ← Login check (JWT) and role check (Admin / Manager / Employee) 

└── client                  ← Frontend (website, port 3000) 

    ├── vite.config.js      ← Sends every /api request to the backend on port 5000 

    └── src 

        ├── App.jsx         ← All page routes 

        ├── context/        ← Keeps the logged-in user and token 

        ├── api/axios.js    ← Adds the login token to every request 

        ├── components/     ← Navbar, Sidebar, Clock-in widget, Modal, Stat cards 

        └── pages/          ← Login, Dashboard, Employees, Attendance, SkillMatrix, Performance, Leaves, Profile 

    

4. How to Run the Project :- 

Step 1: Install Node.js 

Download the LTS version from https://nodejs.org. 

Step 2: Set up the database (MongoDB Atlas) 

Create a free account on https://www.mongodb.com/cloud/atlas and create a free M0 cluster. Go to Database Access and create a database user. Use a password made of letters and numbers only. 

Go to Network Access and add 0.0.0.0/0 (Allow Access from Anywhere). 

Click Connect → Drivers and copy the connection string. 

Step 3: Create the .env file 

Inside the server folder, next to index.js, create a file named exactly .env with this line: 

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-address>.mongodb.net/manpower_db 

On Windows PowerShell you can create it from the terminal (run this inside the server folder): 

Set-Content -Path .env -Encoding ascii -Value 'MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-address>.mongodb.net/manpower_db'  

If .env is missing, the server falls back to a local MongoDB, and then to a temporary in-memory database whose data is lost when the server stops. 

Step 4: Start the backend (Terminal 1) 

cd server 

npm install 

npm run dev 

Wait for these lines: 

[Env] MONGODB_URI found: YES 

[Database] Connected to MongoDB at mongodb+srv://... 

[Server] Backend running on port 5000  

If the database is empty, demo data is added automatically on the first start. 

Step 5: Start the frontend (Terminal 2) 

  

Open a second terminal (the + button in VS Code): 

cd client 

npm install 

npm run dev 

Open http://localhost:3000 in the browser. 

Both terminals must stay running at the same time. 

cd server 

node seed.js  

This deletes all data and inserts the demo users, skills, 5 days of attendance and sample leaves again. 

  

4. Demo Login Accounts 

All accounts use the password password123. You can log in with either the email or the Employee ID. 

Employee ID	Email	Role 

EMP-1001	admin@manpower.com	              Admin 

EMP-1002	manager@manpower.com           	Manager 

EMP-1003	employee@manpower.com	              Employee 

EMP-1004	david.chen@manpower.com	Employee 

EMP-1005	elena.r@manpower.com	               Employee 

EMP-1006	james.w@manpower.com          	Employee 

EMP-1007	priya.s@manpower.com	               Employee 

EMP-1008	robert.m@manpower.com	                      Employee 

  

The login page also has quick Admin / Manager / Employee buttons that fill these in. 

  

5. How the Project Works: From Login to End 

5.1 Login 

The user enters an email (or Employee ID) and password and clicks Sign In. 

The frontend sends them to POST /api/auth/login. 

The backend finds the user, checks that the account is Active, and compares the password with the stored bcrypt hash. 

If it matches, the backend returns a JWT token (valid for 7 days) and the user details. 

The frontend saves the token in the browser (localStorage) and opens the Dashboard. 

From now on every request carries this token. The backend checks it on every API call, and also checks the user's role before allowing Admin or Manager actions. 

If the token expires or is invalid, the user is sent back to the Login page automatically. 

 

5.2 What each role sees 

Page (sidebar)	Admin	Manager	Employee 

Dashboard	Admin Dashboard	Manager Dashboard	Employee Home 

Employee Directory	✓	✓	– 

Attendance	Workforce Roster	Workforce Roster	My Attendance 

Skill Matrix	✓	✓	– 

Performance	✓	✓	– 

Leaves	Leave Approvals	Leave Approvals	My Leaves 

My Profile	✓	✓	✓ 

5.3 Dashboard 

Admin / Manager: total workforce, present, absent and on-leave counts for today, today's attendance breakdown chart, department availability comparison, real-time shift availability roster (Morning / Evening / Night), recent attendance activity and pending leave requests. 

Employee: the Clock In / Clock Out widget, their own recent attendance, their leave requests and a daily checklist. 

5.4 Attendance 

Employee:  

On the Dashboard, the employee chooses the work mode (On-Site / Remote / Field) and clicks Clock In. This saves today's record as Present with the clock-in time. 

At the end of the shift they click Clock Out. The worked hours are calculated from these two times. 

Under My Attendance they see their own attendance history. 

Admin / Manager (Workforce Roster): 

Live Workforce Roster: who is present, late, absent or on leave on any date, with filters for department, shift and status. 

Manual Entry: mark or correct attendance for any employee (for example Absent, Late or Half-Day) with notes. 

History logs: filter by date range, department, employee, shift or status. 

Generate Report: a workforce report for a chosen period, with days present, hours worked, overtime and punctuality per employee, which can be downloaded as PDF or printed.  

Attendance status values: Present, Late, Half-Day, Absent, On Leave. 

5.5 Employee Directory (Admin / Manager) 

See every employee with ID, role, department, designation, shift and skills. 

Search and filter by department, role, shift and status. 

Admin only: Add New Employee (ID, name, email, password, role, department, designation, shift and skills, each tagged Beginner / Intermediate / Expert), edit details, deactivate (an Inactive user cannot log in) or delete an employee. 

5.6 Skill Matrix (Admin / Manager) 

Maintain the skills catalog (for example CNC Machine Operation, PLC Automation, Quality Inspection, Forklift Operation, Electrical Safety). Admins can add, edit or delete skills. 

Search the workforce by skill, category, proficiency and department, for example "who are the Expert CNC operators in Operations?". This helps assign the right worker to a station when someone is absent. 

5.7 Performance (Admin / Manager) 

Choose a period: Today, This Week, This Month, This Year or a Custom Range. 

The system automatically calculates metrics for every worker from attendance: 

Attendance % = days present ÷ days recorded × 100 

Punctuality % = days on time ÷ days present × 100 (Late days reduce it) 

Total hours worked, average daily hours and overtime (hours beyond 8 per day) 

Late days, absent days and leave days 

The Performance Scorecard table shows every worker with these numbers, along with team totals (total workers, average attendance rate, total hours, total overtime). 

A Manager can open the Manager Performance Review Scorecard for an employee and give star ratings (1–5) for Productivity, Quality, Punctuality, Teamwork and Initiative, plus supervisor comments. 

The overall score is the average of the five ratings. The review is saved for that month together with the attendance metrics, and its status changes from "Pending Review" to "Reviewed". 

5.8 Leaves 

Employee: 

Opens My Leaves and applies for leave: leave type (Annual / Sick / Casual / Emergency), start and end date, and reason. 

The request is saved as Pending, and the employee can track its status. 

Admin / Manager: 

Open Leave Approvals and see all requests. 

Approve or Reject each one. The approver is recorded with the decision. 

5.9 My Profile (everyone) 

View personal and employment details: ID, email, department, designation, assigned shift and account status. 

Update contact phone number and own skill ratings. 

5.10 Logout 

Clicking Logout removes the token from the browser and returns to the Login page. The data stays saved in MongoDB Atlas. 

  

6. End-to-End Example (One Working Day) 

Morning: Employee Alex logs in → clicks Clock In (On-Site). 

Manager logs in → Dashboard shows who is present in each shift and department. David is absent today. 

Manager opens Skill Matrix, searches for David's skill and finds another qualified worker to cover his station. 

Priya applied for sick leave → Manager approves it in Leave Approvals, so she shows as "On Leave", not Absent. 

Evening: Alex clicks Clock Out → hours worked are recorded. 

Month end: Manager opens Performance, chooses This Month, checks attendance %, punctuality and overtime, and submits star ratings and comments for each worker. 

Admin opens Attendance → Generate Report and downloads the monthly workforce report as PDF. 

7. API Summary 

  

All routes start with /api. Every route except login needs the JWT token. 

  

Feature	Method & URL	Who 

Login	POST /auth/login	Everyone 

Current user	GET /auth/me	Logged in 

Update profile	PUT /auth/profile	Logged in 

Employees	GET /employees, GET /employees/:id (view); POST /employees, PUT / DELETE /employees/:id (change)	View: Admin, Manager · Change: Admin 

Clock in / out	POST /attendance/clock-in, POST /attendance/clock-out, GET /attendance/today	Logged in 

Live availability	GET /attendance/availability	Admin, Manager 

Attendance history	GET /attendance/history	Everyone (employees see only their own) 

Workforce report	GET /attendance/report	Admin, Manager 

Manual attendance	POST /attendance/admin-mark	Admin, Manager 

Skills catalog	GET / POST /skills/catalog, PUT / DELETE /skills/catalog/:id	Admin edits 

Skill matrix search	GET /skills/matrix	Logged in 

Leaves	GET / POST /leaves, PUT /leaves/:id/status	Employee applies, Admin / Manager approve 

Dashboard stats	GET /dashboard/stats	Logged in 

Performance	GET /performance/team, GET /performance/daily, GET /performance/metrics/:employeeId, GET /performance/history, POST /performance/review, PUT /performance/review/:id	Admin, Manager (employees: own metrics) 

Health check	GET /health	Anyone 

8. Troubleshooting 

Problem	Cause and fix 

ENOENT: Could not read package.json	You are in the wrong folder. Run npm commands inside server or client. 

Missing script: "start" or "seed"	You are in the client folder. These scripts exist only in server. 

"Login failed. Please check credentials."	The backend is not running or has crashed. Check Terminal 1 and open http://localhost:5000/api/health. 

"Invalid credentials"	The user is not in the database. Run node seed.js inside server. 

[Env] MONGODB_URI found: NO	The .env file is missing, in the wrong folder, or saved as .env.txt. 

bad auth : authentication failed	Wrong database password in .env. 

IP not whitelisted / timeout	Add 0.0.0.0/0 in Atlas → Network Access. 

No Vite / localhost link	The frontend runs in a separate terminal: cd client then npm run dev. 

9. Security Notes 

Passwords are never stored as plain text. They are hashed with bcrypt. 

The .env file is listed in .gitignore, so the database password is not uploaded to GitHub. 

Role checks run on the server, so an Employee cannot call Admin or Manager APIs even by typing the URL. 

For a real deployment, also set a strong JWT_SECRET in .env. 
