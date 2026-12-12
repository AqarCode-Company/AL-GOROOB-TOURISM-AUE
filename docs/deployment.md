# Deploying to Cloud Run

The app is one container: Express serves `/api/*` and the built SPA from `dist/`.
Cloud Run injects `PORT` (8080 by default) and the server already listens on
`0.0.0.0:$PORT`.

## What has to be true first

- A Google Cloud project with **billing enabled**. Cloud Run does not run on the
  free Spark plan, so the Firebase project needs to be on Blaze with a billing
  account attached.
- You can open that project in the Cloud console. If `gcloud config set project`
  or the console says you need additional access, the account you are using does
  not own it and nothing below will work.
- These APIs enabled on the project: Cloud Run, Cloud Build, Artifact Registry,
  Secret Manager.

```bash
gcloud config set project PROJECT_ID
gcloud services enable \
  run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com
```

Cloud Run supports `me-central1` (Doha), the closest region to Sharjah, along
with `me-west1` (Tel Aviv) and the European regions.

## Environment variables

| Variable | Set where | Why |
| --- | --- | --- |
| `GEMINI_API_KEY` | runtime, as a secret | Live flight board and flight-status lookup. Without it those endpoints answer 503. |
| `VITE_GOOGLE_MAPS_API_KEY` | **build time**, as a build arg | Compiled into the browser bundle for the weather widget. Not a runtime variable. |
| `NODE_ENV` | runtime | `production` makes the server serve `dist/` instead of running Vite. |
| `PORT` | injected by Cloud Run | Do not set it yourself. |

The Maps key ends up in the public bundle by design. Restrict it in Google Cloud
to the Weather API and to your Cloud Run hostname (HTTP referrer), or it will
work for anyone who copies it.

## Deploy

Store the Gemini key first:

```bash
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-
```

### Without the weather widget (no build args needed)

```bash
gcloud run deploy al-goroob-tourism \
  --source . \
  --region me-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

The Dockerfile in the repo is used for the build. The weather widget will show
its unavailable state until the next path is used.

### With the weather widget

```bash
gcloud builds submit --config cloudbuild.yaml \
  --substitutions=_IMAGE=me-central1-docker.pkg.dev/PROJECT_ID/algoroob/app:latest,_VITE_GOOGLE_MAPS_API_KEY=YOUR_MAPS_KEY

gcloud run deploy al-goroob-tourism \
  --image me-central1-docker.pkg.dev/PROJECT_ID/algoroob/app:latest \
  --region me-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

The Artifact Registry repository (`algoroob` above) has to exist first:

```bash
gcloud artifacts repositories create algoroob \
  --repository-format docker --location me-central1
```

The service account running the service needs `roles/secretmanager.secretAccessor`
on the secret. The default compute service account has it if it was granted
project-wide; otherwise add it explicitly.

`gcloud run deploy --source .` derives its upload ignore list from `.gitignore`,
which already excludes `.env` files. If you ever add credentials to a file that
`.gitignore` does not cover, add a `.gcloudignore` too.

## After the first deploy

1. Copy the service URL Cloud Run prints.
2. Firebase console -> Authentication -> Settings -> Authorized domains: add that
   hostname. Without it Google sign-in fails on the live site.
3. Smoke test:

```bash
curl https://SERVICE_URL/api/health
curl -o /dev/null -w '%{http_code}\n' https://SERVICE_URL/
curl -o /dev/null -w '%{http_code}\n' https://SERVICE_URL/admin
```

`/api/health` should report `"liveSearchConfigured": true` once the Gemini secret
is wired.

## Notes

- The runtime image carries only the four packages the server imports
  (express, dotenv, @google/genai, zod); the frontend packages are build-time
  only. `npm ci --omit=dev` comes to about 45 MB of `node_modules`.
- Scale-to-zero is the default, so the first request after idle pays a cold
  start of a few hundred milliseconds.
- If you would rather serve the SPA from the CDN, the alternative shape is
  Firebase Hosting for `dist/` with a rewrite of `/api/**` to this Cloud Run
  service. That keeps the static side cached at the edge and the API separate.
