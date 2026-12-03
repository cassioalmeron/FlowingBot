# FlowingBot

A Retrieval-Augmented-Generation (RAG) chat application: upload documents into named "collections", embed them into a vector database, and chat with an LLM that retrieves relevant context from those collections before answering.

## Stack

- **Frontend:** React 19, TypeScript, Vite 7, React Router, Jest
- **Backend:** .NET 10, ASP.NET Core, Entity Framework Core
- **Database:** SQLite (default/local) or PostgreSQL, switchable via configuration — no code changes needed
- **Vector DB:** [Qdrant](https://qdrant.tech/)
- **LLM providers:** [Ollama](https://ollama.com/) (local) or OpenAI, via `Microsoft.Extensions.AI`
- **Logging:** Serilog
- **Telemetry:** OpenTelemetry (traces, metrics, logs over OTLP), see [docs/opentelemetry.md](docs/opentelemetry.md)
- **Infra:** Docker, Docker Compose, Nginx

## Project Structure

```
src/
  server/                   .NET solution (FlowingBot.sln)
    FlowingBot.Api/         ASP.NET Core API (controllers, middleware, Program.cs)
    FlowingBot.Core/        Domain models, services, EF Core DbContext & migrations
    FlowingBot.Console/     Manual test harness (not a shipped app)
    FlowingBot.Tests/       MSTest unit tests
  web/                      React/Vite frontend
    src/Pages/              Home, Chat, Config, Collections (List/New/Query), Tests
    src/Components/         Menu, ConfirmationModal, Spinner, icons, Grid, NewButton, EditButton, DeleteButton
    src/styles/Common.css   Shared table, header, button and modal styles (use the design tokens in src/index.css)
    src/services/api.ts     API client (current)
docs/                       Feature task logs and business-rules docs
docker-compose.yml
DOCKER_SETUP.md             Full Docker reference & troubleshooting
```

## Prerequisites

Running locally (outside Docker) requires:
- .NET 10 SDK
- Node.js (for the frontend)
- An LLM provider: [Ollama](https://ollama.com/) running locally, and/or an OpenAI API key
- A running [Qdrant](https://qdrant.tech/) instance reachable at `QDRANT_HOST` — Qdrant is **not** bundled in `docker-compose.yml` and must be started separately

## Running Locally

```bash
# Backend
cd src/server
dotnet run --project FlowingBot.Api
# API at http://localhost:5000, Swagger at /swagger (Development only)
# EF Core migrations apply automatically on startup

# Frontend (separate terminal)
cd src/web
npm install
npm run dev
# Dev server at http://localhost:5173
```

## Environment Variables

See `.env.example` for the full template. Key variables:

| Variable | Purpose |
|---|---|
| `API_PORT` / `FRONTEND_PORT` | Host ports for the Docker services |
| `ASPNETCORE_ENVIRONMENT` | `Development` enables Swagger UI and verbose errors |
| `DATABASE_PROVIDER` | `sqlite` (default) or `postgres` |
| `DATABASE_CONNECTION_STRING` | Connection string for the selected provider |
| `QDRANT_HOST` | Qdrant host (vector DB) |
| `OLLAMA_ENDPOINT` / `OLLAMA_EMBEDDING_MODEL` | Ollama endpoint and embedding model (embeddings always go through Ollama) |
| `OLLAMA_MODEL_NAME` | Chat model when `Source=Ollama` |
| `OPENAI_API_KEY` / `OPENAI_MODEL_NAME` | Chat model when `Source=OpenAI` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | OTLP collector endpoint (e.g. `http://localhost:18889`); empty or unset disables telemetry |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | OTLP protocol (`grpc`) |
| `VITE_API_BASE_URL` | Frontend's API base URL |

When running locally, the API loads the env file at the repository root on startup (DotNetEnv, searching up from the working directory). In Docker no such file exists inside the container and the variables come from the compose environment.

Note: chat LLM provider (Ollama vs OpenAI) and model name are also configurable at runtime from the app's **Config** page, stored in the database.

## Available Scripts

### Frontend (`src/web/`)
```bash
npm run dev            # Dev server with HMR
npm run build           # Type-check + production build
npm run lint            # ESLint
npm run preview         # Preview the production build
npm test                # Run Jest tests
npm run test:watch      # Jest watch mode
npm run test:coverage   # Jest with coverage report
```

### Backend (`src/server/`)
```bash
dotnet build
dotnet run --project FlowingBot.Api
dotnet publish -c Release --output ./publish
dotnet test
dotnet ef database update --project FlowingBot.Core   # manual migration (usually not needed — see below)
dotnet clean
```

Database migrations apply automatically when the API starts.

### Telemetry

To see traces, metrics and logs locally, start the Aspire Dashboard with `./scripts/otel-dashboard.ps1` (UI at http://localhost:18888), set `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:18889` and `OTEL_EXPORTER_OTLP_PROTOCOL=grpc` in the root env file, then run the API. When the API runs in Docker, use `http://host.docker.internal:18889` instead, since `localhost` inside the container is the container itself. Details in [docs/opentelemetry.md](docs/opentelemetry.md).

## Testing

- **Frontend:** Jest + React Testing Library (`src/web/src/App.test.tsx` is currently the only test — a render smoke test).
- **Backend:** MSTest unit tests in `FlowingBot.Tests`, run against EF Core's InMemory provider (no integration tests against real SQLite/Postgres/Qdrant yet).

## Running with Docker

```bash
cp .env.example .env    # then edit .env
docker-compose up --build
```

This starts the `backend` and `frontend` containers only — Ollama and Qdrant must be reachable externally (adjust `OLLAMA_ENDPOINT` / `QDRANT_HOST` accordingly, e.g. `host.docker.internal` if they run on the Docker host).

See [DOCKER_SETUP.md](DOCKER_SETUP.md) for the complete setup guide, environment variable reference, and troubleshooting.

## Documentation

Feature-level business rules and task history live under [docs/documentation/](docs/documentation/index.md) and `docs/tasks/`.
