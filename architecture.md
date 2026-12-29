# PROFS Docker architecture

[Docker Compose](compose.yaml) defines **two containers**. The `app` container serves the frontend and backend together. The `db` container runs PostgreSQL.

```mermaid
flowchart TD
    Browser["Browser · runs React"]
    Browser -->|"localhost:3000"| App
    Browser -->|"localhost:8000"| App

    subgraph App["Container 1 · profs-demo-app-1"]
        Server["Uvicorn + FastAPI · port 8000"]
        Server -->|"Pages and assets"| Files["Compiled React files"]
        Server -->|"/api/ requests"| API["Python backend"]
    end

    subgraph DB["Container 2 · profs-demo-db-1"]
        Postgres[("PostgreSQL 16")]
    end

    API <-->|"Docker network · db:5432"| DB
    Postgres --- Volume[("Persistent volume · records")]
```

## Container 1 — Application (`app`)

- **Frontend** — Node.js builds React during the [Docker image build](Dockerfile). FastAPI serves the compiled files for the dashboard and all three brand sites. React runs in the browser.
- **Backend** — Uvicorn runs FastAPI on port `8000`. The same Python process handles API requests and checks for overdue tasks.
- **Host ports** — Both `localhost:3000` and `localhost:8000` forward to `app:8000`. Either address serves both the website and the API.

## Container 2 — Database (`db`)

PostgreSQL 16 stores enquiries, owner assignment rules and content drafts in the `profs` database. The `records` volume keeps the data when Docker recreates the container.

## How the containers communicate

Compose waits for PostgreSQL to become healthy before starting `app`. On the shared Docker network, the backend uses the service name `db` to reach PostgreSQL on port `5432`. This port is internal to Docker.

For example, when someone submits an enquiry at `localhost:3000`, the browser sends `POST /api/intake` to that same address. FastAPI writes the enquiry to `db:5432` and returns the new enquiry ID to the browser.
