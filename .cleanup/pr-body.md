Removes committed output and dead weight, puts the backend and the docs where they belong, and prepares a Cloud Run container. Verified by installing, typechecking and building the exact tree that is being merged, before the merge.

## Removed (37 files)

- `export/` (25) - an Angular + ASP.NET + Postgres scaffold. It is generated in the browser by `src/lib/monorepoExport.ts` and downloaded from the admin console; the committed copy is output, not source, and had drifted from the generator. The generator is untouched.
- `.gmp_cache/` (8) - Google Maps Platform agent-skill cache left behind by the AI Studio toolchain.
- `public/assets/aistudio/` (2) - an unreferenced PNG and a pasted text file with no extension.
- `DRAFT_firestore.rules` - byte-identical to `firestore.rules`.
- `bun.lock` - replaced by `package-lock.json`; it predated the dependency fix, and two lockfiles is a standing conflict.

## Fixed

- `npm install` failed on a clean clone: the root devDependency `esbuild ^0.25.0` conflicts with Vite 8's peer requirement of `^0.27 || ^0.28`. Nothing imports esbuild directly. `autoprefixer` was unused too.
- `eslint` and `@firebase/eslint-plugin-security-rules` moved to devDependencies.
- `.gitignore` now covers build output, logs, env files, editor and OS noise, .NET `bin/`/`obj/`, the generated `export/` folder and tool caches.
- `.env.example` lists only the variables the code reads (`APP_URL` was dead) and marks which one is build-time.

## Structure

- `server.ts` -> `server/index.ts`, with the production static path resolving to `../dist`.
- `security_spec.md` -> `docs/firestore-security.md`, `firebase-blueprint.json` -> `docs/firebase-blueprint.json`.
- `README.md` added: stack, layout, commands, API surface, environment variables, Firebase setup.
- `vite.config.ts` uses `import.meta.dirname` instead of `__dirname`, clearing a Vite warning.

## Deploy readiness

- `Dockerfile` (two stages, `node:24-alpine`), `.dockerignore`, `cloudbuild.yaml`.
- `docs/deployment.md`: prerequisites, APIs to enable, every env var and whether it is runtime or build time, the exact `gcloud` commands, and the post-deploy step Google sign-in needs.
- `dependencies` now holds only the four packages the Node server imports (express, dotenv, @google/genai, zod). React, Vite, Tailwind and Firebase are build-time only, so the runtime install drops from 451 MB to 45 MB.

## Known and unchanged

The JS bundle is 1.48 MB in one chunk, so code-splitting the admin console is the obvious later win. No deployment was performed and no Cloud resources were created.
