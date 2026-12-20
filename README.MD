# Trail Mate — Assignment 2

Trail Mate is a hiking and places app with a Hapi backend API and a SvelteKit frontend. The backend handles accounts, JWT authentication, and place data. The SvelteKit app calls that API for signup, login, and adding trails.

## Requirements

- Node.js and npm
- MongoDB for persistent local development (or MongoDB Atlas)
- MongoDB Compass (optional, for viewing database records)
- Chromium for Playwright browser tests

## First-time setup

### Hapi backend

From the Assignment 2 repository root:

```sh
npm install
```

Copy `.env.example` to `.env`. Set private values for `COOKIE_PASSWORD` and `JWT_SECRET`, each at least 32 characters long. Set `DATABASE_URL` to your local MongoDB or Atlas database if you want data to persist. Keep `.env` private and do not commit it.

### SvelteKit frontend

Install the frontend packages:

```sh
cd Trail_Mate-svelte
npm install
```

Create `Trail_Mate-svelte/.env` with the local Hapi API address:

```env
API_BASE_URL=http://localhost:3000
```

`API_BASE_URL` is public configuration, so it contains no credentials. For deployment, set it to the deployed Hapi API origin.

## Run locally

Run the backend and frontend in separate VS Code terminals. Start Hapi first so the API is ready for the frontend.

**Terminal 1 — from the repository root:**

```sh
npm start
```

Hapi should report that it is running on port `3000`.

**Terminal 2 — from `Trail_Mate-svelte`:**

```sh
npm run dev
```

Open the SvelteKit frontend at [http://localhost:5173](http://localhost:5173). The Hapi website and API are at [http://localhost:3000](http://localhost:3000); Swagger UI is at [http://localhost:3000/documentation](http://localhost:3000/documentation).

Keep both terminals running while using signup, login, or other API-backed frontend features. If Vite reports that another process already owns port 5173, stop that process with Ctrl+C in its terminal before starting it again.

## API and authentication

The API is documented in Swagger at `/documentation`; `/swagger.json` provides its generated OpenAPI description. Signup is `POST /api/users` and login is `POST /api/users/authenticate`. Both return a JWT bearer token. Protected requests send it in the `Authorization: Bearer <token>` header. `/api/users/me` and the `/api/places` routes require a token.

The existing Hapi website continues to use cookie sessions. In the SvelteKit app, signup and login save the returned token in shared in-memory state and use it for the protected Add Trail request. That state is cleared on logout and when the page is refreshed, so users need to sign in again after a refresh.

## Current frontend features

The SvelteKit app currently includes signup, login, logout, and an authenticated Add Trail form. The form sends the place name, description, difficulty, category, distance, and optional coordinate pair to Hapi. The backend supports place create, list, detail, update, and delete API routes, and its existing Hapi pages support the broader place workflow.

The Hapi app also has Cloudinary image upload/delete support for its website forms. The SvelteKit Add Trail form does not currently upload images.

## Tests and checks

Run the Hapi unit/API tests:

```sh
npm test
```

Install Playwright's browser once if needed:

```sh
npx playwright install chromium
```

Run the complete end-to-end suite:

```sh
npm run test:e2e
```

Playwright starts Hapi on port `3100` and SvelteKit on port `5173`. The test Hapi process uses temporary in-memory storage, so E2E accounts and places do not modify the database configured in `.env`. The suite covers the Hapi website, API authentication and place operations, and the SvelteKit signup → add trail → logout → login → add trail flow.

To watch the SvelteKit browser flow:

```sh
npm run test:e2e -- --headed --grep "SvelteKit:"
```

Check SvelteKit types and accessibility diagnostics:

```sh
cd Trail_Mate-svelte
npm run check
```

The frontend uses Svelte 5 and TypeScript 6.

## Database

With `DATABASE_URL` set, accounts and places persist in MongoDB across restarts. Without it, Hapi uses temporary in-memory storage, and that data is lost when the process stops.

For local MongoDB, Compass can connect to:

```text
mongodb://127.0.0.1:27017/trail_mate
```

The app stores records in the `users` and `places` collections. Atlas uses the connection string in `DATABASE_URL`; keep that value private.

## Deployment notes

The Hapi service is configured for Render. Set `DATABASE_URL`, `COOKIE_PASSWORD`, `JWT_SECRET`, and `CORS_ORIGINS` in Render's environment settings. `CORS_ORIGINS` should contain the exact deployed SvelteKit origin, without a trailing slash. Keep `JWT_SECRET` stable across deploys; API tokens expire after one hour.

Render supplies `PORT`; Hapi uses it at startup. Set `HOST` to `0.0.0.0` if needed by the service configuration. The SvelteKit frontend is a separate app and needs a supported SvelteKit deployment adapter and `API_BASE_URL` set to the Hapi service's public origin when it is deployed.
