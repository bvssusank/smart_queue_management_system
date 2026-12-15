# Smart Queue Management System (Banking)

Digital token queue for a bank. Customers pick a service and get a token with their position and an
estimated wait. Staff call customers from their counter. Admins manage staff, customers and counters.

- Frontend: React + TypeScript + Vite + Tailwind CSS (`frontend/`)
- Backend: Java 17+, Spring Boot 3, Spring Security + JWT, Spring Data JPA (`backend/backend/`)
- Database: PostgreSQL, database name `smart_queue_db`
- Queue rule: FIFO (first in, first out). No AI or machine learning.

## What you need installed (Windows 11)

1. JDK 17 or newer (JDK 21 is fine)
2. Maven (`mvn -v` must work in PowerShell)
3. Node.js 18 or newer (`node -v`, `npm -v`)
4. PostgreSQL + pgAdmin

## One-time setup

### 1. Create the database
Open pgAdmin, right-click **Databases > Create > Database**, name it `smart_queue_db`, save.
It must be a new, empty database. If you used an older version of this project with the same database
name, delete that database and create it again.

### 2. Put your PostgreSQL password in the backend `.env`
Open `backend\backend\.env` in Notepad and replace `PUT_YOUR_POSTGRES_PASSWORD_HERE` with your own
PostgreSQL password. Do not change anything else. (A random `JWT_SECRET` is already filled in.)
Do not put spaces around `=` and do not use a backslash `\` in the password.

## Run the project (two terminals)

**Backend** (double-click `run-backend.bat`, or in PowerShell):

```powershell
cd backend\backend
mvn spring-boot:run
```

Wait for `Started BackendApplication`. The backend is at http://localhost:8080.
The first start creates all tables and demo data automatically.

**Frontend** (double-click `run-frontend.bat`, or in a second PowerShell):

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

To only compile the backend: `cd backend\backend` then `mvn clean install`.

## Demo logins (created on first start)

| Role     | Email              | Password     | Login page          |
|----------|--------------------|--------------|---------------------|
| Admin    | admin@bank.com     | Admin@123    | Staff / Admin login |
| Staff    | staff1@bank.com    | Staff@123    | Staff / Admin login (Counter 1) |
| Staff    | staff2@bank.com    | Staff@123    | Staff / Admin login (Counter 2) |
| Customer | customer@bank.com  | Customer@123 | Customer login      |

Change these passwords before using the app for anything real.

## Try the full flow

1. Log in as the customer, choose **Cash Deposit**, enter an amount, and get a token.
2. In another browser window (or a private window), log in as `staff1@bank.com` and click **Call next customer**.
3. The customer page updates by itself (every 5 seconds) to "It's your turn, go to Counter 1".
4. Staff clicks **Mark completed** (or **Complete and call next**).
5. Admin: add staff or customers, add counters, and assign staff to counters (Counters > Manage).

## How the waiting time is estimated

Each token gets a service time: the service's base minutes, plus extra minutes for larger cash amounts
(over Rs 10,000: +3, over Rs 50,000: +7, over Rs 2,00,000: +15). The backend then simulates the open
counters (counters that are not inactive and have a staff member): customers ahead in the queue take the
earliest free counter. Customers already being served count with the time they have left.
It is only an estimate. To change the numbers, edit `QueueService.java` and the seed data in `DataSeeder.java`.

## Main rules built in

- One active token per customer (double clicks do not create duplicate tokens).
- Token numbers like `CD-004`, numbered per service per day.
- A token can only go Waiting > Serving > Completed. It never goes back.
- A counter row and the next waiting token are locked while "Call next" runs, so two staff cannot call
  the same customer and one customer is never at two counters.
- Staff can only use their own counter. Customers only see their own token. Passwords are BCrypt hashed.
- The backend decides position and wait time. The frontend only displays them.

## Troubleshooting

| Problem | Fix |
|---|---|
| `password authentication failed for user "postgres"` | Wrong `DB_PASSWORD` in `backend\backend\.env`. |
| `database "smart_queue_db" does not exist` | Create it in pgAdmin (step 1). |
| `Could not resolve placeholder 'DB_PASSWORD'` | Run the backend from `backend\backend` (the folder with `pom.xml` and `.env`). In IntelliJ set the working directory to that folder. |
| `JWT_SECRET ... at least 32 characters` | Make `JWT_SECRET` in `.env` longer. |
| `Port 8080 was already in use` | Close the other program, or change `server.port` in `application.properties` and `VITE_API_BASE_URL` in `frontend\.env`. |
| Browser says "Cannot reach the server" | The backend is not running yet, or is not on port 8080. |
| Vite says port 5173 is in use | Close the other Vite window. The port is fixed because the backend only allows `http://localhost:5173`. |
| Column or table errors after changing the models | Delete and recreate the `smart_queue_db` database. |
| Staff sees "not assigned to a counter" | Admin > Counters > Manage, choose the staff member. |

## Folder layout

```
smart-queue-management/
  frontend/                 React + TypeScript app (components, layout, pages/admin|customer|staff, services, hooks, types)
  backend/backend/          Spring Boot app (controller, service, repository, model, security, config, dto, exception)
  run-backend.bat  run-frontend.bat
```
