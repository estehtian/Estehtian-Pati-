# Deploy backend to Google Cloud Run

This repository contains a static GitHub Pages frontend and a separate PHP backend. This Dockerfile deploys only the PHP backend. GitHub Pages cannot execute PHP.

## 1. Required Google Cloud services

Enable Cloud Run, Cloud Build, Artifact Registry, and (if used) Cloud SQL Admin APIs. Select one Google Cloud project and configure billing before deploying. Cloud Run has a free usage allowance, but Google Cloud may still require an active billing account and charges can apply beyond allowances.

## 2. Build and deploy from the repository

Run these commands in Google Cloud Shell from the repository directory:

```bash
gcloud config set project PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
gcloud builds submit --tag REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/estehtian-pati-backend
gcloud run deploy estehtian-pati-backend \
  --image REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/estehtian-pati-backend \
  --region REGION \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated
```

Replace PROJECT_ID, REGION, and REPOSITORY with real values. Create the Artifact Registry Docker repository first if it does not exist:

```bash
gcloud artifacts repositories create REPOSITORY \
  --repository-format=docker \
  --location=REGION \
  --description="Estehtian Pati backend images"
```

For a private API, remove `--allow-unauthenticated` and configure authenticated access instead. Do not expose administrative endpoints publicly.

## 3. Configure database secrets

The PHP backend expects MySQL. Create one database and import `sql/schema.sql` once. Store DB credentials in Secret Manager and attach them to the Cloud Run service; do not put passwords in Git.

Example (after creating secrets):

```bash
gcloud run services update estehtian-pati-backend \
  --region REGION \
  --set-secrets DB_PASS=DB_PASS:latest \
  --set-env-vars DB_HOST=DB_HOST,DB_PORT=3306,DB_NAME=DB_NAME,DB_USER=DB_USER,APP_BASE_URL=https://BACKEND_URL
```

The command above is a template: replace each placeholder with the actual value. For Cloud SQL, configure the Cloud Run service's Cloud SQL connection and use the database socket configuration supported by the application. Do not assume a database is connected merely because the container deployed.

## 4. Verify deployment

After deployment, copy the HTTPS service URL from Cloud Run and open it in a browser. Confirm the expected homepage responds, then test registration, login, session persistence, video submission, voting, and database writes using a non-production test account.

Inspect Cloud Run logs for PHP errors and database connection failures. A successful container deployment or HTTP response alone does not prove all application workflows work.

## 5. Frontend integration and production checklist

- Keep the static frontend on GitHub Pages or deploy it separately.
- Configure frontend API requests to the actual Cloud Run URL only after the API routes and response formats have been verified.
- Add strict CORS allowlisting for the exact frontend origin, CSRF protection suitable for cross-origin sessions, rate limits, and abuse controls before opening write endpoints publicly.
- Move Gemini requests to a server-side endpoint and keep the Gemini key in Secret Manager. A key entered in browser JavaScript is not secret.
- Use official, authorized TikTok APIs and comply with their access and display rules. This repository does not currently provide verified live TikTok ranking data.
- Run functional and security tests before describing the application as production-ready.

## Current scope

This package provides a PHP 8.3 + Apache container for Cloud Run and deployment documentation. It does not create a Google Cloud project, database, secrets, or live TikTok integration automatically.
