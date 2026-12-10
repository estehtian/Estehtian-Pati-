# Estehtian Pati — Deployment Package

Import this repository branch to obtain the PHP backend container and deployment guide.

## Added files

- `Dockerfile` — PHP 8.3 + Apache image; serves the `publik/` directory on port 8080.
- `.dockerignore` — excludes local secrets and unnecessary files from the image build.
- `.env.example` — names of required environment variables with placeholders only.
- `CLOUD_RUN_DEPLOY.md` — Google Cloud Run build, deploy, database, and verification steps.

## Deploy

Follow [CLOUD_RUN_DEPLOY.md](CLOUD_RUN_DEPLOY.md). Do not commit real API keys, database passwords, or service account credentials.

## Important

This is a deployment foundation, not a claim that production is already running. The PHP backend still needs a real MySQL database, environment secrets, frontend/API integration, and end-to-end security and workflow tests.
