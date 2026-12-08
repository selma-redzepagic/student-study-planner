# Student Study Planner

A full-stack web app that puts a student's whole semester in one place: courses, assignments, exams, grades, study sessions, weekly schedule and class attendance, with warnings before things slip.

**Live demo:** <https://student-study-planner-xi.vercel.app>

Create an account on the login page to try it. Everything you add is private to your account.

## Features

- **Accounts** – register and log in with email and password. The API is stateless and secured with JWT tokens that expire after 24 hours.
- **Courses, assignments and exams** – full create/read/update/delete for each, organised per course. Assignments can be marked complete.
- **Weighted grades** – define your own grade categories per course (for example Midterm 25%, Homework 20%) and record scores against them. The course average is the sum of each category's average multiplied by its weight, so categories don't have to add up to 100%.
- **Study sessions with conflict detection** – plan sessions with start/end times and notes. Overlapping sessions are rejected.
- **Weekly schedule** – a Monday–Sunday hourly grid with previous/next week navigation. It combines your study sessions, recurring class times (lecture, tutorial or lab) and all-day badges for exams and assignment deadlines.
- **Attendance tracking** – set an attendance threshold per course for lectures, tutorials and labs, then log attended/missed sessions. Each category is reported as `OK`, `AT_RISK` (one more miss would drop you below the threshold) or `FAILED`, with a minimum of three records before anything is flagged. The app also looks back over the last 14 days of your scheduled classes and prompts you to log any you haven't recorded yet.
- **Dashboard** – upcoming exams, assignments due in the next 7 days, today's study sessions, your overall average, pending attendance prompts and attendance warnings.
- **Semester overview** – one chronological timeline of every exam and assignment across all courses, colour-coded and linked to the course pages.
- **Exam reminders** – the API can check whether you have any study sessions planned before an exam and, if not, email you a reminder.
- **Responsive layout** – on small screens the sidebar becomes a slide-out drawer.
- **API docs** – interactive Swagger UI and a Postman collection.

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Java 21, Spring Boot 4.1, Spring Data JPA (Hibernate), Spring Security, Bean Validation, Lombok |
| Auth | JWT with [jjwt](https://github.com/jwtk/jjwt) 0.12.6 |
| Database | MySQL 8 (run with Docker Compose) |
| Email | Spring Mail over Gmail SMTP |
| API docs | springdoc-openapi (Swagger UI), Postman collection |
| Frontend | React 19, TypeScript, Vite, React Router 7, React Hook Form, Axios |
| Testing | JUnit 5, Spring Boot Test, Testcontainers (MySQL) |
| Hosting | Backend on Railway, frontend on Vercel |

## Architecture

The backend is split into layers:

```
src/main/java/com/selma/student_study_planner/
├── web/             REST controllers and global exception handler
├── application/     Services and business logic (conflict detection, grade
│                    averages, attendance status, JWT, email)
├── domain/          JPA entities (User, Course, Assignment, Exam, Grade,
│                    GradeCategory, StudySession, CourseSchedule,
│                    AttendancePolicy, AttendanceRecord)
├── infrastructure/  Spring Data repositories
└── config/          Security, JWT filter, CORS, OpenAPI
```

The frontend lives in `frontend/`. It is a single-page app with protected routes, an auth context that stores the JWT, and an Axios instance that attaches it to every request.

```
frontend/src/
├── api/          Axios instance
├── components/   Layout, Sidebar, ProtectedRoute
├── context/      AuthContext
└── pages/        Dashboard, Courses, Assignments, Exams, Grades,
                  StudySessions, Schedule, Attendance, Semester, Login, Register
```

## Running locally

### Prerequisites

- Java 21
- Node.js and npm
- Docker (for MySQL, and for the integration test)

### 1. Clone the repo

```bash
git clone https://github.com/selma-redzepagic/student-study-planner.git
cd student-study-planner
```

### 2. Start the database

```bash
docker compose up -d
```

This starts MySQL 8 on port **3307** with the database `studyplanner` and the user `student` / `student`, which are the defaults the app expects. Make sure Docker Desktop itself is open, not just installed.

### 3. Set the environment variables

The backend reads its secrets from the environment:

| Variable | Required | Description |
| --- | --- | --- |
| `JWT_SECRET` | yes | Base64-encoded signing key of at least 32 bytes. Generate one with `openssl rand -base64 32`. |
| `MAIL_USERNAME` | yes | Gmail address used to send exam reminders. |
| `MAIL_PASSWORD` | yes | Gmail [app password](https://support.google.com/accounts/answer/185833) for that account. |
| `SPRING_DATASOURCE_URL` | no | Defaults to the Docker database above. |
| `SPRING_DATASOURCE_USERNAME` | no | Defaults to `student`. |
| `SPRING_DATASOURCE_PASSWORD` | no | Defaults to `student`. |
| `PORT` | no | Defaults to `8080`. |

The app will not start unless `JWT_SECRET`, `MAIL_USERNAME` and `MAIL_PASSWORD` are set. If you don't need email, any placeholder values for the two mail variables are enough to start it, but exam reminder emails will not be delivered.

```bash
export JWT_SECRET=$(openssl rand -base64 32)
export MAIL_USERNAME=you@gmail.com
export MAIL_PASSWORD=your-app-password
```

### 4. Start the backend

```bash
./mvnw spring-boot:run
```

The API runs at <http://localhost:8080>. The database tables are created automatically on first start.

### 5. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. By default the frontend talks to `http://localhost:8080/api`. To point it elsewhere, set `VITE_API_URL` (for example in `frontend/.env`).

## API documentation

- **Swagger UI:** <http://localhost:8080/swagger-ui/index.html> while the backend is running. Use the *Authorize* button with the token from `/api/auth/login` to try protected endpoints.
- **Postman:** a ready-made collection is in the `postman/` folder.
- All endpoints except `/api/auth/**` require an `Authorization: Bearer <token>` header.

Main resource groups: `auth`, `courses`, `assignments`, `exam`, `grade`, `grade-categories`, `study-session`, `course-schedule`, `attendance` and `dashboard`.

## Tests

```bash
./mvnw test
```

This includes an integration test that starts a real MySQL container with Testcontainers and checks that overlapping study sessions are rejected, so Docker must be running. The default Spring context test also needs the database and environment variables from the steps above.

## Deployment

- **Backend:** deployed on Railway, with the environment variables above set in the Railway dashboard.
- **Frontend:** deployed on Vercel from the `frontend/` folder using the Vite preset, with `VITE_API_URL` set to the backend's `/api` URL. `frontend/vercel.json` rewrites all routes to `index.html` so client-side routing works on refresh.
- **CORS:** the backend only accepts requests from `http://localhost:5173` and the Vercel domain. If you deploy the frontend somewhere else, add its origin in `SecurityConfig.java`.

## Author

Selma Redzepagic – Computer Science and Engineering, International University of Sarajevo
