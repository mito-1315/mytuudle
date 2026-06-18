# MyTuudle — Java Coding Platform Backend

This is the Node.js + Express backend service for MyTuudle. It integrates with Supabase for the database and file storage, and provides a sandboxed Java code execution engine using child processes.

## Tech Stack
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Security**: Helmet, CORS, Rate Limiting (`express-rate-limit`), Parameter Pollution protection (`hpp`), XSS Sanitization (`xss-clean`), and Request Validation (`express-validator`).
- **Authentication**: JWT (separately managed Access & Refresh Tokens for Students vs. Admins)
- **Compilation/Execution**: Safe sandboxed local execution wrapper utilizing `javac` and `java` child processes.

---

## File Structure

```
backend/
├── config/
│   ├── supabase.js         — Supabase client (service role)
│   ├── jwt.js              — JWT helpers
│   └── constants.js        — App-wide constants
├── controllers/
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── problem.controller.js
│   ├── submission.controller.js
│   ├── studyMaterial.controller.js
│   ├── challenge.controller.js
│   ├── analytics.controller.js
│   ├── home.controller.js
│   └── admin/
│       ├── admin.auth.controller.js
│       ├── admin.users.controller.js
│       ├── admin.problems.controller.js
│       ├── admin.materials.controller.js
│       ├── admin.scheduler.controller.js
│       └── admin.analytics.controller.js
├── database/
│   └── schema.sql          — Supabase database migration scripts
├── middleware/
│   ├── auth.middleware.js      — Student token check
│   ├── admin.middleware.js     — Admin token check
│   ├── rateLimit.middleware.js
│   ├── validate.middleware.js  — validation extractor
│   ├── upload.middleware.js    — Multer image storage
│   └── error.middleware.js     — global Express error handler
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── problem.routes.js
│   ├── submission.routes.js
│   ├── studyMaterial.routes.js
│   ├── challenge.routes.js
│   ├── analytics.routes.js
│   ├── home.routes.js
│   └── admin/
│       ├── admin.auth.routes.js
│       ├── admin.users.routes.js
│       ├── admin.problems.routes.js
│       ├── admin.materials.routes.js
│       ├── admin.scheduler.routes.js
│       └── admin.analytics.routes.js
├── services/
│   ├── auth.service.js
│   ├── user.service.js
│   ├── storage.service.js      — avatar uploads to Supabase storage
│   ├── java.executor.js        — compilation & runtime sandbox wrapper
│   ├── judge.service.js        — judging queue and evaluation comparison
│   ├── streak.service.js       — active streaks tracking logic
│   └── analytics.service.js    — statistics aggregation
├── utils/
│   ├── response.js         — standardized API responses helper
│   ├── logger.js           — Winston logger
│   ├── hash.js             — bcrypt hashing helpers
│   └── sanitize.js
├── validations/
│   ├── auth.validation.js
│   ├── user.validation.js
│   ├── problem.validation.js
│   └── submission.validation.js
└── server.js               — main server loader
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher)
- **JDK 17 or higher** installed on the server machine (the path must have `java` and `javac` binaries available globally in command line environment).
- **Supabase Account** & active database project.

### 2. Environment Variables Configuration
Copy `.env.example` to `.env` and fill in the configuration options:

```bash
cp .env.example .env
```

Review and populate:
- `JWT_SECRET` & `JWT_REFRESH_SECRET`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (highly privileged key to bypass RLS for admin operations)

### 3. Database Initialization
Copy the SQL schema queries from `backend/database/schema.sql` and run them inside your Supabase **SQL Editor** console. This will initialize the tables, indexes, triggers, and relation joins.

### 4. Create first Admin
Execute the admin seed script to generate a default administrator account in the `admin_users` table:

```bash
cd backend
npm run seed:admin
```

This will output a default username/password combination to log in to the administrator portal.

### 5. Running the Backend
To start the development server with hot-reloading:

```bash
npm install
npm run dev
```

The server runs on `http://localhost:5000` by default.

---

## Security Implementation
- **Helmet**: Secures HTTP response headers.
- **CORS**: Configured to restrict external site access to the frontend origin only.
- **Body Protection**: Prevents HTTP Parameter Pollution (HPP) and body injections.
- **Express Rate Limits**: Applied to mitigate brute force logins (10 attempts/15min on auth paths, 100 requests/15min globally).
- **Sandboxed Execution**: Submissions compile and run with limited system memory (`-Xmx256m`) and strict execution timeouts (default 2s) to prevent runaway execution.
