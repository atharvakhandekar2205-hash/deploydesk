# DeployDesk — Deployment & Incident Management

🚀 Live Demo

🌐 Production Application: https://deploydesk-five.vercel.app

⚙️ Backend API Health: https://deploydesk-api.onrender.com/api/health

💻 GitHub Repository: https://github.com/atharvakhandekar2205-hash/deploydesk

DeployDesk is a full-stack deployment management platform built with React, Node.js, Express and MongoDB.

DeployDesk is a MERN-stack workspace for engineering teams to record services, track deployment outcomes and manage incidents in one place. It is a practical deployment-operations tracker with manually maintained service status and team-entered deployment records; it does **not** connect to cloud providers or execute deployments.

## Features
- JWT-based registration, login and authenticated API access.
- Create and manage services across Development, Staging and Production.
- Record deployments with version, environment, status, commit reference and release notes.
- Create incidents with severity and lifecycle status (Open → Investigating → Resolved).
- Dashboard metrics, service health summary and recent deployments.
- Search, validation, ownership-scoped database queries and error responses.
- Responsive dark SaaS dashboard.

## Stack
React 18 + Vite, Node.js, Express, MongoDB/Mongoose, JWT, bcrypt, Recharts, Lucide.

## Architecture
`client/` contains the React single-page application. `server/` contains the Express API, Mongoose models, authentication middleware, route handlers and centralized error handling. Each database record is scoped to its authenticated owner.

## Requirements
- Node.js 18 or newer and npm.
- MongoDB Atlas database (or local MongoDB).
- Git.

## Setup
1. Clone the repository.
2. Install root and app dependencies:
   ```bash
   npm install
   npm run install:all
   ```
3. Create `server/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
   JWT_SECRET=use-a-long-random-secret
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ```
4. Start both applications from the repository root:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173`, register an account and add a service before creating deployments or incidents.

The API health check is available at `http://localhost:5000/api/health`.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard`
- `GET|POST /api/services`, `PATCH|DELETE /api/services/:id`
- `GET|POST /api/deployments`, `PATCH|DELETE /api/deployments/:id`
- `GET|POST /api/incidents`, `PATCH|DELETE /api/incidents/:id`

All resource and dashboard endpoints require `Authorization: Bearer <token>`.

## Testing checklist
Manually verify:
1. Register with valid data; reject invalid email/short password and duplicate email.
2. Log in with correct credentials; reject incorrect credentials.
3. Add a service; verify it persists after refresh and belongs only to the signed-in user.
4. Create a deployment linked to that service; verify it appears in the list and dashboard.
5. Create an incident; move it through Investigating to Resolved.
6. Try a request without a token and an invalid record ID; verify 401/400 responses.
7. Delete a record and confirm it disappears.

Known limitations: no live cloud provider integrations, automated deployment execution, email notifications, role-based team access or real-time event streaming. The weekly chart is explicitly illustrative; KPI counts are computed from MongoDB records.

## Code0 development log
> Complete this section with evidence from your actual Code0 sessions. Do not claim a task was performed unless you ran it and independently reviewed the result.

| Activity | Code0 assistance | Independent verification | Outcome |
|---|---|---|---|
| Architecture review | Ask Code0 to map the client/server structure and identify module responsibilities. | Check the proposed structure against the actual routes, models and components. | Record the actual changes and result here. |
| API implementation review | Ask Code0 to review resource routes, ownership scoping and validation. | Exercise each endpoint with authenticated and unauthenticated requests. | Record the actual changes and result here. |
| MongoDB integration | Ask Code0 to explain model references and query population. | Create records and verify persistence and populated service references. | Record the actual changes and result here. |
| Debugging | Ask Code0 to investigate a real error encountered during local testing. | Reproduce before and after the fix and inspect server/client output. | Record the actual bug and fix here. |
| Testing/refactoring | Ask Code0 to suggest edge cases and readability improvements. | Run the checklist above and review each change. | Record the actual test outcome here. |

## Screenshots / demo
Add genuine screenshots to `screenshots/` and embed them here before submission, for example:
`![DeployDesk dashboard](screenshots/dashboard.png)`

## Security notes
Never commit `.env`, database credentials or JWT secrets. Use a unique production secret and restrict MongoDB network access appropriately before deployment.

## Application Screenshots

<p align="center">
  <img src="./screenshots/screenshot-1.png" width="48%" alt="DeployDesk screenshot 1">
  <img src="./screenshots/screenshot-2.png" width="48%" alt="DeployDesk screenshot 2">
</p>

<p align="center">
  <img src="./screenshots/screenshot-3.png" width="48%" alt="DeployDesk screenshot 3">
  <img src="./screenshots/screenshot-4.png" width="48%" alt="DeployDesk screenshot 4">
</p>

<p align="center">
  <img src="./screenshots/screenshot-5.png" width="48%" alt="DeployDesk screenshot 5">
  <img src="./screenshots/screenshot-6.png" width="48%" alt="DeployDesk screenshot 6">
</p>

<p align="center">
  <img src="./screenshots/screenshot-7.png" width="48%" alt="DeployDesk screenshot 7">
  <img src="./screenshots/screenshot-8.png" width="48%" alt="DeployDesk screenshot 8">
</p>

<p align="center">
  <img src="./screenshots/screenshot-9.png" width="48%" alt="DeployDesk screenshot 9">
  <img src="./screenshots/screenshot-10.png" width="48%" alt="DeployDesk screenshot 10">
</p>

<p align="center">
  <img src="./screenshots/screenshot-11.png" width="48%" alt="DeployDesk screenshot 11">
</p>

Security Notes

* Never commit .env files, database credentials or JWT secrets.
* Use a unique, strong production JWT secret.
* Restrict MongoDB network access.
* Keep sensitive configuration in environment variables.

CodeZero (Code0) — AI Development Workflow

Requirement acknowledgement: CodeZero was part of the development workflow specified in the assessment.

I attempted to configure the CodeZero VS Code extension and complete its Frigga account authentication. However, the browser-based authentication process did not complete successfully, even after granting the requested permission.

As a result, I could not verify a working CodeZero session or honestly attribute any implementation, debugging, refactoring, or testing activities to the extension.

Independent development and verification:

* Implemented the MERN application and its core functionality.
* Created backend API tests and verified that all 17 automated tests passed.
* Documented the application architecture, setup instructions, features, and limitations.
* Added application screenshots to make the implementation easy to review.

I am disclosing this limitation transparently rather than reporting unverified AI-assisted activities.


































































