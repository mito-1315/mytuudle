# Dockerization and Railway Deployment Documentation

This document provides a comprehensive guide to the Docker architecture, local development, security configuration, and Railway deployment instructions for the MyTuudle coding platform.

---

## 1. Architecture Overview

MyTuudle utilizes a decoupled frontend/backend architecture with a secure sandboxed execution runner for Java submissions.

```mermaid
graph TD
    User([User Browser]) -->|HTTPS| Frontend[Vite Frontend]
    User -->|HTTPS| Backend[Express Backend / Docker]
    Backend -->|Internal Subprocess| JVM[Java Virtual Machine]
    JVM -->|Restricted Sandbox| Policy[java.policy Sandbox]
    Backend -->|API Calls| Supabase[(Supabase Database)]
```

### Key Architectural Features:
- **Modular Docker Container**: The backend container bundles Node.js (v20) and OpenJDK (v17) to support both the REST API and compile-on-demand code verification.
- **Subprocess Isolation**: Submissions are compiled and run inside short-lived Java processes spawned by the backend.
- **Security Sandboxing**: The JVM utilizes a custom Java Security Policy that strictly enforces access control boundaries.

---

## 2. Directory Structure

Below is the structure of the Docker-related configurations added to the project:

```
mytuudle/
├── docker-compose.yml          # Root orchestration for local development
├── @Docs/
│   └── deployment_docs.md      # Deployment & Architecture Docs (This file)
├── backend/
│   ├── Dockerfile              # Multi-runtime runtime build (Node + Java)
│   ├── .dockerignore           # Excludes local files from Docker build context
│   └── services/
│       ├── java.executor.js    # Node execution manager
│       └── java.policy         # JVM Security Manager boundaries
└── frontend/
    └── src/
        └── app/
            └── services/
                └── api.ts      # Configured to support environment variables
```

---

## 3. Java Execution Pipeline & Security Sandbox

Java submissions are executed inside a secure multi-layer sandbox to prevent malicious acts (e.g. infinite loops, network outbound calls, file system modification, process spawning):

1. **Isolation Layer**: Subprocesses run inside a Linux container environment, limiting host machine exposure.
2. **JVM Resource Limits**: The heap size is strictly restricted using `-Xmx<limit>m` and `-Xms32m`.
3. **Execution Timeout**: Node.js monitors execution time and forcefully kills the process (`SIGKILL`) if it exceeds `JAVA_EXEC_TIMEOUT_MS`.
4. **Security Manager (`java.policy`)**: A strict Java Security Manager policy is enforced during execution. It disables:
   - Outbound network requests (`java.net.SocketPermission`)
   - Writing/deleting filesystem paths (`java.io.FilePermission`)
   - Spawning subprocesses (`execute` action is omitted)
   - Exiting the JVM process manually (`exitVM` permission is omitted)

---

## 4. Environment Variables

Create a `.env` file in the `backend/` directory for local execution:

| Variable Name | Default Value / Example | Description |
|---|---|---|
| `NODE_ENV` | `development` | Run mode (`development` or `production`) |
| `PORT` | `5000` | Port the backend process listens on inside the container |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin URL |
| `JWT_SECRET` | `your_jwt_secret` | JWT access token signature key |
| `JWT_REFRESH_SECRET` | `your_refresh_secret` | JWT refresh token signature key |
| `ADMIN_JWT_SECRET` | `your_admin_secret` | JWT signature key for administrators |
| `SUPABASE_URL` | `https://your-proj.supabase.co` | Supabase endpoint URL |
| `SUPABASE_SERVICE_ROLE_KEY` | `your_service_role` | Supabase service role API key |
| `JAVA_EXEC_TIMEOUT_MS` | `5000` | Code execution timeout limit in milliseconds |
| `JAVA_COMPILE_TIMEOUT_MS` | `10000` | Code compilation timeout limit in milliseconds |
| `JAVA_MEMORY_LIMIT_MB` | `256` | Maximum heap size allocated to user Java code (MB) |
| `JAVA_TEMP_DIR` | `./uploads/java_tmp` | Host path for short-lived submission builds |

---

## 5. Local Docker Setup & Run Commands

Ensure Docker and Docker Compose are installed on your host system.

### Build the Backend Container
```bash
docker compose build
```

### Run the Services Locally
```bash
docker compose up -d
```

### Stop Services
```bash
docker compose down
```

---

## 6. Railway Deployment Steps

Railway automatically detects the `backend/Dockerfile` and deploys it directly.

1. **Log in to Railway**: Go to [Railway.app](https://railway.app/).
2. **Create a New Project**: Click **New Project** and connect your GitHub repository.
3. **Configure the Backend Service**:
   - Set the root directory/context path to `/backend` or select `/backend` as the build context.
   - Railway will automatically run the `Dockerfile` inside `backend/`.
4. **Configure Environment Variables**:
   - Add all environment variables listed in the Environment Variables section to your Railway service's **Variables** tab.
   - Note: Do NOT hardcode the `PORT` variable. Let Railway automatically bind the service to the internal port (defaulting to `5000` in the Dockerfile).
5. **Verify Deployment**:
   - Visit the health check endpoint: `https://your-railway-app.up.railway.app/api/health` to confirm the backend is up.

---

## 7. Troubleshooting

- **Compilation / Permission Errors on Temp Dir**:
  Make sure permissions on `/usr/src/app/uploads` are writeable. The Dockerfile contains `chmod -R 777 uploads/` to address this issue.
- **Java Security Manager Refuses to Start**:
  On Java 18+, enabling the security manager may require the flag `-Djava.security.manager=allow` (though JDK 17 headless handles `-Djava.security.manager` correctly).
- **CORS Violations**:
  Ensure `FRONTEND_URL` matches the frontend deployment URL exactly (including `https://` and no trailing slash).
