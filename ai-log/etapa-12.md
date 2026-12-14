# Stage 12: AI log

## Tools
- Gemini

## Conversations
- https://share.gemini.google/30mjZyZQN9Hh

## Key requests

### 1. Creating Dockerfiles and Nginx configuration for production
- **Asked**: I asked Gemini for step-by-step instructions and explanations to containerize the SafeInstal backend and frontend using Docker and Nginx.
- **Got**: I received a multi-stage `frontend/Dockerfile` (building static assets with `node:22-alpine` and serving them via `nginx:1.27-alpine`), `frontend/nginx.conf` with `try_files` for React Router SPA support, `backend/Dockerfile` running as the non-root `node` user with `npm ci --omit=dev`, and `.dockerignore` files for both projects.
- **Changed or rejected**: I verified that `VITE_API_URL` is passed as a Docker build `ARG` pointing to `http://localhost:3001` because React executes in the host browser rather than inside the container network.

### 2. Orchestrating all three services with Docker Compose and startup retries
- **Asked**: I needed to connect `db`, `backend`, and `frontend` in `docker-compose.yml` and handle database startup delays inside containers.
- **Got**: Gemini updated `backend/src/server.js` with an `asteaptaDb()` retry loop and provided the full `docker-compose.yml` using `depends_on` with `condition: service_healthy`, internal service DNS (`DB_HOST: db`), and required environment variable checks (`${JWT_SECRET:?...}`).
- **Changed or rejected**: I ensured the database name `safeinstal` matched across `.env.example`, `docker-compose.yml`, and `database/schema.sql`, and kept a valid 32+ character test secret in `.env.example` for clean-clone automated evaluation.

## What I learned / what did not work
I learned the difference between internal Docker Compose networking (where containers reach MariaDB at `db:3306`) and host-side browser requests (which require `localhost:3001`). I also learned how multi-stage Docker builds keep production images small by excluding Node build tools, and why Nginx requires `try_files $uri $uri/ /index.html` to prevent 404 errors when refreshing client-side routes.