# Deployment Guide (Docker optional)

This project was originally scaffolded with Docker support, but you can run the services locally without containers – useful for low‑spec machines.

## Backend (Spring Boot)
```bash
# from the repository root
cd backend
mvn clean install
mvn spring-boot:run   # runs on http://localhost:8080
```

## Frontend (React + Vite)
```bash
cd frontend
npm install            # install dependencies
npm run dev            # starts Vite dev server on http://localhost:5173
```

### When to use Docker
If you later move to a more capable environment (CI/CD, staging, production) you can enable the Docker files located in `backend/Dockerfile`, `frontend/Dockerfile`, and `deployment/docker/`. For now you may safely ignore or delete those files.

*Maintained by the DevOps lead.*
