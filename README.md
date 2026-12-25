# ApplyTrack — Smart Internship Application Tracker

ApplyTrack gives each person a private dashboard for internship and job applications. Record where you applied, move applications through hiring stages and see which deadlines need attention.

## Features

- Register, sign in, restore a session on refresh and log out.
- Track company, role, location, work type, status, priority, deadline, applied date, job link and notes.
- Add and edit in one form, confirm deletions and load six examples into an empty account.
- Search by company or role, filter by stage and sort by newest entry or earliest deadline.
- Switch between a list and five board columns. Use a card's status menu to move it.
- Review totals, CSS status bars, upcoming dates and overdue reminders. Click a deadline to edit it.
- Use light or dark mode on desktop or mobile. See loading, empty, success and error states.

## Technologies

JavaScript throughout. React, Vite, React Router, browser fetch, plain CSS variables, Lucide icons and locally bundled Manrope font on the client. Node.js, Express, Mongoose, MongoDB Atlas, bcryptjs, jsonwebtoken, dotenv and cors on the server. npm workspaces share one lockfile. concurrently runs both development processes.

## Architecture

```text
Browser
  React pages and components
         | api.js sends JSON and a Bearer token
         v
  Express app.js
    |-- public health and registration/login routes
    |-- requireUser -> profile and application routes
    |                     |
    |                 Mongoose models -> MongoDB Atlas
    +-- handleError -> JSON error response
```

| File or directory | Responsibility |
| --- | --- |
| package.json | Installs the two workspaces and runs common scripts |
| client/src/main.jsx | Routes, session state, theme and toast messages |
| client/src/Auth.jsx | Login and registration forms |
| client/src/Brand.jsx and Landscape.jsx | Logo and illustrated sign-in screen |
| client/src/api.js | Adds the token, sends requests and handles failures |
| client/src/Dashboard.jsx | Loads data and coordinates updates |
| client/src/Overview.jsx | Counts, status chart and deadline links |
| client/src/Applications.jsx | Search, filter, sort, list and board |
| client/src/Editor.jsx and options.js | Modal form, shared choices and date formatting |
| client/src/style.css and dashboard.css | Theme, form and responsive layout rules |
| server/index.js and config/database.js | Load settings, connect to MongoDB and start listening |
| server/app.js | Set up CORS, JSON parsing, routes and error handlers |
| server/config/samples.js | Build six examples relative to today |
| server/models/ | Define fields and validation for users and applications |
| server/middleware/ | Verify JWTs and convert errors to JSON |
| server/routes/ | Handle requests and query the current user's data |
| server/api.test.js | Test the API with a disposable MongoDB process |

### How authentication works

1. Registration sends a name, email and password. Express validates the fields and bcrypt hashes the password before saving the user.
2. Login looks up the normalized email and bcrypt compares the submitted password with the stored hash.
3. Either successful action returns public user details and a signed JWT containing the user ID. The token expires after seven days.
4. React saves the token in localStorage and opens the dashboard. The fetch helper sends it in the Authorization header.
5. The server verifies the signature and expiration, loads the user and scopes application queries to that user's ID. A record belonging to another user returns 404.
6. Logout removes the local token. A rejected session sends the browser back to sign-in.

## Setup and installation

Use Node.js 24 or newer with npm. Run commands from the project root in PowerShell.

```powershell
npm install
Copy-Item server/.env.example server/.env
```

Run the copy command only on first setup. `npm run setup` is an alias for installation. On macOS or Linux use `cp server/.env.example server/.env`.

1. Create or select a MongoDB Atlas cluster. Give a database user read/write access to the **applytrack** database and add your current IP to the project's network access list.
2. Choose **Connect → Drivers → Node.js**. Copy the connection string. Replace the credential placeholders with your database user's credentials. Percent-encode reserved characters in the username and password. Put `applytrack` after the host slash and before the query string, keeping the supplied options.
3. Open `server/.env`. Paste the complete URI after `MONGODB_URI=` on one line.
4. Generate a private signing secret locally with the command below. Paste the output after `JWT_SECRET=` on its own line.

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Leave PORT and CLIENT_ORIGIN blank for the defaults of 5000 and `http://localhost:5173`. No client environment file is needed by default. For custom ports, set CLIENT_ORIGIN to the exact frontend origin and set VITE_API_URL in `client/.env` to the API base including `/api`, without a trailing slash. Restart after changing settings. Keep database credentials and the signing secret exclusively on the server. Never commit local environment files.

## Running the app

| Command from the root | Result |
| --- | --- |
| `npm run dev` | Start both development processes |
| `npm run dev -w server` | Start just the API with file watching |
| `npm start -w server` | Start just the API once |
| `npm run dev -w client` | Start just Vite |
| `npm run build` | Create the frontend production bundle in client/dist |
| `npm test` | Run the API integration test without Atlas |

Open [ApplyTrack](http://localhost:5173) and choose **Create account**. Check [API health](http://localhost:5000/api/health) for `{"status":"ok"}`. Use Ctrl+C to stop. If startup fails, check the URI, IP access list, database permissions and required environment variables. If the frontend cannot connect, check that both processes are running and the browser origin matches CLIENT_ORIGIN.

The automated test starts a temporary local MongoDB instance, uses random credentials and removes the database afterwards. The first run downloads a MongoDB executable archive, which can be close to 900 MB on Windows. Later runs can reuse the cached binary.

## Screenshots

### Dashboard

![ApplyTrack dashboard](screenshots/dashboard.png)

### Board view

![ApplyTrack board view](screenshots/board.png)

### Sign in

![ApplyTrack sign in](screenshots/login.png)

### Dark mode

![ApplyTrack dark mode](screenshots/dark-mode.png)

## API endpoints

Use JSON request bodies. Protected endpoints expect `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | /api/health | Public | Check API availability |
| POST | /api/auth/register | Public | Send name, email and password to create a session |
| POST | /api/auth/login | Public | Send email and password to start a session |
| GET | /api/auth/me | Protected | Read your profile |
| GET | /api/applications | Protected | List your applications |
| POST | /api/applications | Protected | Create an application with company and role required |
| GET | /api/applications/stats | Protected | Return total, counts, overdueCount, overdue and upcoming |
| POST | /api/applications/seed | Protected | Insert six examples per call |
| GET | /api/applications/:id | Protected | Read one application |
| PUT | /api/applications/:id | Protected | Change supplied fields, including status alone |
| DELETE | /api/applications/:id | Protected | Delete one record and return 204 |

List parameters are `search` (literal, case-insensitive company or role), `status` (Applied, Assessment, Interview, Offer or Rejected) and `sort` (newest or deadline). For example, `/api/applications?search=intern&status=Applied&sort=deadline`. Missing deadlines sort last. Dates use YYYY-MM-DD. Work types are Remote, Hybrid and Onsite. Priorities are Low, Medium and High.

Errors have a `message` field. Common codes include 400 for invalid input, 401 for failed authentication, 404 for unknown routes or unavailable records, 409 for a duplicate email and 500 for unexpected server errors.

## Manual testing checklist

- [ ] Visit /dashboard while logged out and confirm the sign-in redirect.
- [ ] Register, refresh, log out, try an incorrect password and sign back in.
- [ ] Load sample data. Expect six applications, one interview, one offer and one overdue deadline.
- [ ] Add an application, edit its notes and open it again from a deadline. Check required fields and invalid links.
- [ ] Search for a role, filter by status and try both sorts. Clear filters before checking the whole board.
- [ ] Move a card to Offer. Check the totals, deadline list and saved status after refresh.
- [ ] Cancel a deletion, then confirm it. Verify the record disappears.
- [ ] Toggle dark mode, refresh and check a narrow screen.
- [ ] Register a second account and check that its dashboard is empty.
- [ ] Stop the API while the client runs separately, trigger a search and check the retry action after restarting.

## Known limitations

- Calendar days use UTC. Offer and Rejected are considered finished. The deadline panel includes up to three recent overdue and four upcoming dates. Counts cover all applications regardless of filters. Refresh to update dates after midnight.
- Lists and statistics load the user's records without pagination. This is intended for personal trackers.
- There are no email reminders, password reset, refresh tokens or server-side token revocation. Logout clears the current browser's copy. JavaScript can read localStorage, so protect against script injection and use HTTPS when deploying.
- A production host must serve the built client with a fallback to index.html for React Router and run the API separately.

## AI Development Experience (Code0)

I used the Code0 (CodeZero) VS Code extension during development to understand, review and test this project. Code0 was connected through the GitHub Copilot CLI provider. The activities below are the actual tasks I gave Code0, what it helped with, what I independently verified in the running application, and the outcome.

### 1. Understanding the authentication flow

- **Task given to Code0:** Explain the authentication flow in simple steps: register, login, JWT, password hashing, and how each user only sees their own applications, naming the exact files involved.
- **How Code0 helped:** It traced the flow through `client/src/Auth.jsx`, `client/src/api.js`, `server/routes/auth.js`, `server/middleware/auth.js`, `server/models/User.js` and `server/routes/applications.js`. It explained that passwords are hashed with `bcrypt.hash(password, 12)`, checked at login with `bcrypt.compare`, and never stored as plain text. It also showed that every application stores a required `user` reference, application routes use `requireUser`, and queries are scoped with `{ user: req.user.id }`, so another account's application ID returns 404 instead of revealing the record.
- **What I independently verified:** I registered and signed in through the UI, refreshed into my own dashboard, added an application, and confirmed the dashboard showed only my data with the correct status count and deadline.
- **Outcome:** I can explain the register, login, JWT and per-user data isolation flow and where each part lives in the code.

### 2. Reviewing validation and error handling

- **Task given to Code0:** Review where required fields, email, password, dates, links, status, priority and work type are validated on the frontend and backend, which HTTP status codes are returned, and which gaps I should test manually.
- **How Code0 helped:** It mapped the frontend form constraints against the server schemas and the error middleware in `server/middleware/errors.js`, and summarised the JSON `message` error format and status codes such as 400 for invalid input, 401 for failed authentication, 404 for unavailable records and 409 for a duplicate email. It also listed manual test gaps not covered explicitly by `server/api.test.js`, including invalid enum values, malformed or cross-protocol job links, impossible dates, malformed application IDs and cross-account access.
- **What I independently verified:** I used the add-application form with its required company and role fields, saved valid applications, and checked that the dashboard counts and deadline badges updated correctly.
- **Outcome:** I have a concrete manual testing list for validation and error cases, and I understand which checks happen in the browser and which are enforced again by the API and database schema.

### 3. Checking dashboard statistics and deadline logic

- **Task given to Code0:** Explain how dashboard statistics, upcoming deadlines and overdue deadlines are calculated, which statuses count as finished, how dates are compared, and which exact manual tests verify the counts after adding, editing, moving status and deleting.
- **How Code0 helped:** It explained the statistics and deadline rules, including that Offer and Rejected are treated as finished, and gave step-by-step manual tests with expected counts for adding applications, moving them between statuses, deleting them and checking list limits.
- **What I independently verified:** I added two applications with different statuses and deadlines and confirmed the dashboard showed Total applications 2, Applied 1, Assessment 1, and upcoming deadlines of 5 days and 14 days. I also switched between list and board views and searched for a company name to confirm filtering worked.
- **Outcome:** The dashboard numbers matched my manual expectations, and I can explain how status counts and deadline badges are produced.

### 4. Final pre-submission review

- **Task given to Code0:** Do a final pre-submission review: check `.gitignore` and env examples for secret safety, README completeness for a public GitHub submission, and any obvious bug or missing test that could break register, login, CRUD, search, filter, board view or dark mode, listing findings by severity and what to verify manually before pushing.
- **How Code0 helped:** It inspected the tracked files, ignore coverage, setup instructions and the most failure-prone UI and API paths, and ran repository checks including Git status and the test command as part of the review.
- **What I independently verified:** I confirmed the real `.env` file is ignored by Git, `server/.env.example` contains variable names only, the README documents setup, run instructions, API endpoints, limitations and screenshots, and I manually tested sign-in, adding applications, search, board view and theme switching in the running app.
- **Outcome:** The repository was prepared for a public push without committing secrets, with screenshots and this Code0 activity log added to the README.
