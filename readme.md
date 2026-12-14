# SafeInstal
A web application that efficiently manages plumbing and heating problems and interventions for a service company's clients.

## Data model
| Field | Type | Notes |
| --- | --- | --- |
| title | text | required, max 100 chars |
| resolved | boolean | toggled from the list, default false |
| priority | fixed values | mica (low), medie (medium), mare (high) |
| category | relation | `categorii` table (foreign key, optional): Instalații sanitare, Instalații termice, Întreținere |
| description | text | optional, shown only on the detail page |
| user | relation | the owner of the item, always taken from the login token (stage 11) |

Sample data used across all stages:
1. Scurgere țeavă baie principală, active, mare
2. Verificare anuală centrală termică, done, medie
3. Înlocuire robinet calorifer, active, mica

## AI usage
| Tool | Used for |
| --- | --- |
| Gemini | Drafting README contents, HTML/CSS layout, JS logic, and Vite/React setup |
| Claude | Reviewing the stages against the guides, fixes and the visual redesign |

Details per stage:
- Stage 1: Used AI to understand Git commands, set up the initial HTML semantic structure, and create the responsive CSS Grid/Flexbox layout for the mockup. Manual adjustments were made to the dark theme, specific CSS classes, and layout spacing. See the `ai-log/` folder.
- Stage 2: Used AI to generate the immutable JavaScript array methods (map, filter, reduce) and console tests according to the assignment requirements. See the `ai-log/` folder.
- Stage 3: Used AI to guide the Vite project initialization, file cleanup, JSX conversion, and README updates according to the lab requirements. See the `ai-log/` folder.
- Stage 4: Used AI to split the UI into React components (InterventieList and InterventieCard), pass data via props, implement conditional rendering for empty lists, and map array items with unique keys. See the `ai-log/` folder.
- Stage 5: Used AI to move the data array into React state (`useState`), implement immutable toggle and delete functions, lift state up to the App component, and add a toggleable dark mode theme. See the `ai-log/` folder.
- Stage 6: Used AI to move the data into `db.json` served by json-server, write the fetch function in `api.js`, load the list with `useEffect`, and handle the loading and error states. See the `ai-log/` folder.
- Stage 7: Used AI to add the shared `request` function and the POST/PATCH/DELETE calls in `api.js`, write the controlled and validated `InterventieForm`, move toggle and delete to the server, and add `tw.json` and the `data-testid` attributes for the automated check. See the `ai-log/` folder.
- Stage 8: Used AI to set up React Router (layout, list, detail, about and 404 pages), split the global stylesheet into CSS Modules next to each component, and check the routes in a built version of the app. See the `ai-log/` folder.
- Stage 9: Used AI to write the Express backend (router, server side validation, CORS, central error handling), remove json-server from the frontend, and test every route with curl and an automated `node --test` suite. See the `ai-log/` folder.
- Stage 10: Used AI to write the MariaDB schema and Docker Compose setup, move the routes to parameterized SQL with a JOIN, make the form reusable for editing on the detail page, and test persistence, SQL injection and the full CRUD from a headless browser. See the `ai-log/` folder.
- Stage 11: Used AI to add register and login with bcrypt and JWT, protect the intervention routes with a middleware, take the user id only from the token, build the auth context, private routes and login/register pages, and test ownership with curl, `node --test` and a headless browser. See the `ai-log/` folder.
- Stage 12: Used AI to write the Dockerfiles (backend, and a two-step frontend build served by nginx), the nginx rule for React Router, the three-service `docker-compose.yml`, and the retry on the database connection, then test a clean start, the detail page refresh and persistence after `down`/`up`. See the `ai-log/` folder.

## How to run
Needs only Docker Desktop (running). From the repository root:
```
cp .env.example .env      # then change the passwords and JWT_SECRET
docker compose up --build
```
Then open http://localhost:8080 and log in with a demo account
(`ana@safeinstal.local` or `bogdan@safeinstal.local`, password `parola123`)
or create a new one. The API answers on http://localhost:3001. Generate the
`JWT_SECRET` with
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`;
the value in `.env.example` works, but it is public. If port 8080 or 3001 is
taken, change `FRONTEND_PORT` or `BACKEND_PORT` in `.env`.

For development with instant reload, run the database in Docker and the two
apps with Node: add `ports: ["3306:3306"]` to the `db` service, copy
`backend/.env.example` to `backend/.env` (same `DB_*` values, plus the
`JWT_SECRET`), then:
```
docker compose up -d db
cd backend && npm install && npm run dev     # terminal 1, http://localhost:3001
cd frontend && npm install && npm run dev    # terminal 2, http://localhost:5173
```

The static mockup from stages 1 and 2 is kept in `mockup/` (open `mockup/index.html` in the browser).

## Stage 2: data logic
Plain JavaScript, no DOM. `interventii.js` holds the array and the functions
that read and change it. Results are printed in the browser console (F12).

## Stage 3: Vite and React project
The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the list is still printed raw.

## Stage 4: components
The list is rendered from the data, through two components:
- `InterventieList` receives the whole array and renders one card per item
- `InterventieCard` receives a single item through props and displays it

## Stage 5: local state and events
The list lives in React state. Checking and deleting work from the page,
and the counters in the header follow automatically. A button in the
header switches between light and dark mode. Changes are lost on refresh,
which is what stage 6 and stage 10 fix.

## Stage 6: data from a mock API
The list is served by json-server from `db.json`. The app fetches it on load
and shows a loading state and an error state.

    npm run api   # terminal 1, http://localhost:3001
    npm run dev   # terminal 2, http://localhost:5173

(json-server and `npm run api` were removed in stage 9.)

## Stage 7: form and validation
Interventions can be added from the page. The form is controlled and validated,
and every change (add, toggle, delete) goes to the API before it shows up
in the list.

## Stage 8: routing and detail page
Four pages behind React Router, inside a shared layout (header with navigation,
footer):
- `/` the list and the add form
- `/interventii/:id` the detail page of one intervention, loaded from the API
  with the id from the address (it also shows the category and description,
  which do not fit on the card); a missing id shows an error message
- `/despre` the about page
- any other address shows the app's 404 page

Component styles moved to CSS Modules (`*.module.css` next to each component
and page); `index.css` keeps only the color variables, the themes and the
shared classes (`panel`, `btn`, `btn-danger`, `badge`, `error`, `empty`).

## Stage 9: own backend
json-server is gone. The API is an Express server in `backend/`, with REST
routes, server side validation and CORS. Data is still kept in memory and
resets on restart (stage 10 moves it to MariaDB).

| Method | Route | Success | Errors |
| --- | --- | --- | --- |
| GET | `/interventii` | 200 | |
| GET | `/interventii/:id` | 200 | 400 invalid id, 404 missing |
| POST | `/interventii` | 201 + the new item | 400 invalid data |
| PATCH | `/interventii/:id` | 200 + the updated item | 400, 404 |
| DELETE | `/interventii/:id` | 204, no body | 400, 404 |
| GET | `/health` | 200 `{ "status": "ok" }` | |

Every error has the same shape, `{ "error": "..." }`, and the frontend shows
that message. The server keeps only the known fields (`titlu`, `prioritate`,
`rezolvata`, `categorie`, `descriere`); anything else sent by the client is
ignored.

Test the API without the interface (Git Bash), with the server running:

    curl -s -w ' -> %{http_code}\n' http://localhost:3001/interventii
    curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/interventii \
      -H "Content-Type: application/json" -d '{"titlu":"Din curl","prioritate":"mare"}'
    curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/interventii \
      -H "Content-Type: application/json" -d '{"titlu":""}'
    curl -s -w ' -> %{http_code}\n' http://localhost:3001/interventii/999
    curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/interventii/7

Or run the automated tests: `cd backend && npm test`.

## Stage 10: MariaDB and full CRUD
MariaDB runs in Docker. Data lives in three tables, with foreign keys,
parameterized queries and a JOIN that brings the category name with every
intervention. Editing is done on the detail page.

    cp .env.example .env
    docker compose up -d

- `users`, `categorii` and `interventii`; an intervention belongs to a user
  (`ON DELETE CASCADE`) and may have a category (`ON DELETE SET NULL`);
  `prioritate` is an `ENUM`, `rezolvata` a `BOOLEAN`
- the backend connects through a connection pool, with the password in
  `backend/.env`, as the `safeinstal` user (not root); it checks the
  database with `SELECT 1` before it starts
- every query uses `?` placeholders, so a title like
  `x'); DROP TABLE interventii; --` is saved as plain text
- `GET /categorii` returns the categories for the form; an unknown
  `categorie_id` returns 400 "Categoria nu există"
- the same form adds an intervention on the list page and edits it on the
  detail page (title, priority, category, description, resolved); the detail
  page can also delete it
- until stage 11 every intervention belonged to the demo user (id 1); stage 11
  replaced it with the user from the login token

| Command | What it does |
| --- | --- |
| `docker compose up -d` | starts the database in the background |
| `docker compose ps` | shows if it runs and is healthy |
| `docker compose down` | stops it, keeps the data |
| `docker compose down -v` | stops it and deletes the data; the next `up -d` runs `schema.sql` again |

Check the data straight in the database (the password from `.env`):

    docker compose exec db mariadb -u safeinstal -p safeinstal -t -e "SELECT i.id, i.titlu, i.rezolvata, c.nume AS categorie FROM interventii i LEFT JOIN categorii c ON c.id = i.categorie_id"

The backend tests (`cd backend && npm test`) need the database running, with its port published (see How to run).

## Stage 11: authentication
Register and login with hashed passwords and JWT. Every intervention belongs
to a user, and the user id always comes from the token, never from the
request body. Demo accounts: ana@safeinstal.local and bogdan@safeinstal.local,
password parola123 (Ana has 4 interventions, Bogdan 3).

| Method | Route | Answer |
| --- | --- | --- |
| POST | `/auth/register` `{ nume, email, parola }` | 201 `{ token, user }`; 400 invalid data; 409 email already used |
| POST | `/auth/login` `{ email, parola }` | 200 `{ token, user }`; 401 "Email sau parolă greșită" for both a wrong password and an unknown email |
| GET | `/auth/me` | the current user, from the token |

- passwords are stored only as bcrypt hashes (`$2b$10$...`), and the hash is
  never sent back to the client
- `/interventii` is behind the `requireAuth` middleware: no token or an
  invalid one returns 401
- every query filters by `req.user.id`; another user's intervention returns
  404 on read, update and delete, the same as one that does not exist
- the server refuses to start without a `JWT_SECRET` of at least 32 characters
- the frontend keeps the token in `localStorage` and sends it automatically;
  a 401 logs the user out. Private pages send visitors to `/login` and come
  back to the requested page after login; a reload keeps the session
  (checked with `/auth/me`)

Ownership checked with curl (Git Bash), with the server running:

    TOKEN=$(curl -s -X POST localhost:3001/auth/login -H "Content-Type: application/json" \
      -d '{"email":"ana@safeinstal.local","parola":"parola123"}' \
      | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
    curl -s -w ' -> %{http_code}\n' localhost:3001/interventii                                    # 401
    curl -s -w ' -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/interventii   # Ana's 4
    curl -s -w ' -> %{http_code}\n' -H "Authorization: Bearer $TOKEN" localhost:3001/interventii/5 # Bogdan's: 404

The token is kept in `localStorage` for simplicity: any script running in the
page could read it, so a real application would rather use an httpOnly cookie.

## Stage 12: Docker Compose
The whole app runs with one command: nginx serves the built frontend,
Node runs the API, MariaDB keeps the data.

    cp .env.example .env
    docker compose up --build

App: http://localhost:8080 · API: http://localhost:3001

- `backend/Dockerfile`: `node:22-alpine`, `npm ci --omit=dev`, runs as the
  `node` user, not root
- `frontend/Dockerfile`: two steps, Node builds the files, then only `dist`
  is copied into an `nginx` image (no Node in the final image, about 75 MB)
- `frontend/nginx.conf`: `try_files ... /index.html`, so a refresh on
  `/interventii/1` shows the detail page instead of an nginx 404
- `VITE_API_URL` is a build argument set to `http://localhost:3001`, because
  the browser makes the requests, not the container; `CORS_ORIGIN` is
  `http://localhost:8080`
- inside the compose network the backend reaches the database as `db`; the
  backend starts only after the database healthcheck passes, and still
  retries the connection 10 times, 3 seconds apart
- secrets are required with `${VAR:?message}`: without `JWT_SECRET` compose
  refuses to start; the database port is no longer published outside

| Command | What it does |
| --- | --- |
| `docker compose up --build` | builds the images and starts everything |
| `docker compose up -d` | starts in the background, without rebuilding |
| `docker compose ps` | shows the state of the three services |
| `docker compose logs -f backend` | follows the backend output |
| `docker compose down` | stops everything, keeps the data |
| `docker compose down -v` | stops and deletes the database, so `schema.sql` runs again |

## Status
- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [x] Stage 12: Docker Compose
- [ ] Stage 13: final presentation

## Stage 1 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S1-R1 | README: description, fields, sample data, how to run | [README.md](https://github.com/RaduD15/SafeInstal/blob/7d47e4883ee213157637d4574a52bad9be690f30/readme.md) | read |
| S1-R2 | AI usage section | [README.md](https://github.com/RaduD15/SafeInstal/blob/7d47e4883ee213157637d4574a52bad9be690f30/readme.md) | read |
| S1-R3 | AI log for stage 1 | [ai-log/etapa-01.md](https://github.com/RaduD15/SafeInstal/blob/7d47e4883ee213157637d4574a52bad9be690f30/ai-log/etapa-01.md) | read |
| S1-R4 | header, form (text + select), 3 cards with own data | [index.html#L10-L67](https://github.com/RaduD15/SafeInstal/blob/4e3792314524a5aff2f8912e1c15098d907c022e/index.html#L10-L67) | open the page |
| S1-R5 | finished card looks different | [style.css#L154-L161](https://github.com/RaduD15/SafeInstal/blob/4e3792314524a5aff2f8912e1c15098d907c022e/style.css#L154-L161) | look at the card |
| S1-R6 | 2 columns on desktop, 1 under 700px | [style.css#L199-L203](https://github.com/RaduD15/SafeInstal/blob/4e3792314524a5aff2f8912e1c15098d907c022e/style.css#L199-L203) | resize < 700px |
| S1-R7 | visible focus, readable dark theme | [style.css#L194-L197](https://github.com/RaduD15/SafeInstal/blob/4e3792314524a5aff2f8912e1c15098d907c022e/style.css#L194-L197), [style.css#L205-L227](https://github.com/RaduD15/SafeInstal/blob/4e3792314524a5aff2f8912e1c15098d907c022e/style.css#L205-L227) | Tab; dark mode |
| S1-R8 | commit "Stage 1" pushed | [commit 4e37923](https://github.com/RaduD15/SafeInstal/commit/4e3792314524a5aff2f8912e1c15098d907c022e) | commit history |

## Stage 2 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S2-R1 | JS file linked, logs on page load | [index.html#L68](https://github.com/RaduD15/SafeInstal/blob/cb2045e59b7ad93d0c324066c5cae474e99cfa8e/index.html#L68) | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag | [interventii.js#L2-L8](https://github.com/RaduD15/SafeInstal/blob/cb2045e59b7ad93d0c324066c5cae474e99cfa8e/interventii.js#L2-L8) | read |
| S2-R3 | list, count, search, add, toggle, delete | [interventii.js#L10-L67](https://github.com/RaduD15/SafeInstal/blob/cb2045e59b7ad93d0c324066c5cae474e99cfa8e/interventii.js#L10-L67) | console output |
| S2-R4 | add rejects empty name and invalid tag | [interventii.js#L34-L42](https://github.com/RaduD15/SafeInstal/blob/cb2045e59b7ad93d0c324066c5cae474e99cfa8e/interventii.js#L34-L42) | last 2 console lines |
| S2-R5 | original array unchanged after add | [interventii.js#L76-L78](https://github.com/RaduD15/SafeInstal/blob/cb2045e59b7ad93d0c324066c5cae474e99cfa8e/interventii.js#L76-L78) | console line |
| S2-R6 | README Stage 2 section + AI log | [README.md](#stage-2-data-logic), [ai-log/etapa-02.md](ai-log/etapa-02.md) | read |
| S2-R7 | commit "Stage 2" pushed | [commit cb2045e](https://github.com/RaduD15/SafeInstal/commit/cb2045e59b7ad93d0c324066c5cae474e99cfa8e) | commit history |

## Stage 3 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S3-R1 | npm run dev starts without errors | [frontend/package.json](https://github.com/RaduD15/SafeInstal/blob/56e34fc06bc2d70f918077bbd6de99ad4e9a0c26/frontend/package.json) | npm install, npm run dev |
| S3-R2 | app name and counter computed from data | [App.jsx#L7-L18](https://github.com/RaduD15/SafeInstal/blob/56e34fc06bc2d70f918077bbd6de99ad4e9a0c26/frontend/src/App.jsx#L7-L18) | edit data, save |
| S3-R3 | data from README, not from the example | [App.jsx#L1-L5](https://github.com/RaduD15/SafeInstal/blob/56e34fc06bc2d70f918077bbd6de99ad4e9a0c26/frontend/src/App.jsx#L1-L5) | compare with README |
| S3-R4 | stage 1 styles reused | [App.css](https://github.com/RaduD15/SafeInstal/blob/56e34fc06bc2d70f918077bbd6de99ad4e9a0c26/frontend/src/App.css) | look at the page |
| S3-R5 | node_modules ignored, build passes | [frontend/.gitignore](https://github.com/RaduD15/SafeInstal/blob/56e34fc06bc2d70f918077bbd6de99ad4e9a0c26/frontend/.gitignore) | npm run build |
| S3-R6 | README Stage 3 section + AI log | [README.md](#stage-3-vite-and-react-project), [ai-log/etapa-03.md](ai-log/etapa-03.md) | read |
| S3-R7 | commit "Stage 3" pushed | [commit 56e34fc](https://github.com/RaduD15/SafeInstal/commit/56e34fc06bc2d70f918077bbd6de99ad4e9a0c26) | commit history |

## Stage 4 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S4-R1 | 2+ components in src/components/ | [frontend/src/components/](frontend/src/components) | open folder |
| S4-R2 | card receives data through props | [InterventieCard.jsx#L7-L21](https://github.com/RaduD15/SafeInstal/blob/6c155c4f2ebf482c24aeda4edbd7d9460316c5a4/frontend/src/Components/InterventieCard.jsx#L7-L21) | read |
| S4-R3 | map + key={id}, no console warnings | [InterventieList.jsx#L10-L12](https://github.com/RaduD15/SafeInstal/blob/6c155c4f2ebf482c24aeda4edbd7d9460316c5a4/frontend/src/Components/InterventieList.jsx#L10-L12) | F12, Console |
| S4-R4 | message for empty list | [InterventieList.jsx#L4-L6](https://github.com/RaduD15/SafeInstal/blob/6c155c4f2ebf482c24aeda4edbd7d9460316c5a4/frontend/src/Components/InterventieList.jsx#L4-L6) | set array to [] |
| S4-R5 | state changes the card look | [InterventieCard.jsx#L9](https://github.com/RaduD15/SafeInstal/blob/6c155c4f2ebf482c24aeda4edbd7d9460316c5a4/frontend/src/Components/InterventieCard.jsx#L9) | toggle a done flag |
| S4-R6 | README Stage 4 section + AI log | [README.md](#stage-4-components), [ai-log/etapa-04.md](ai-log/etapa-04.md) | read |
| S4-R7 | commit "Stage 4" pushed | [commit 6c155c4](https://github.com/RaduD15/SafeInstal/commit/6c155c4f2ebf482c24aeda4edbd7d9460316c5a4) | commit history |

## Stage 5 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S5-R1 | list kept in useState, in App | [App.jsx#L15](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.jsx#L15) | read |
| S5-R2 | toggling changes state and card look | [App.jsx#L18-L22](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.jsx#L18-L22), [InterventieCard.jsx#L9](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/Components/InterventieCard.jsx#L9) | click a checkbox |
| S5-R3 | delete removes the item | [App.jsx#L24-L26](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.jsx#L24-L26), [InterventieCard.jsx#L23-L29](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/Components/InterventieCard.jsx#L23-L29) | click Delete |
| S5-R4 | header counter derived, not in state | [App.jsx#L34](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.jsx#L34) | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | [App.jsx#L18-L26](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.jsx#L18-L26) | read |
| S5-R6 | light / dark toggle: state + data-theme on html | [App.jsx#L28-L32](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.jsx#L28-L32), [App.css#L257-L302](https://github.com/RaduD15/SafeInstal/blob/54081cdecd6604d3db1490b0c2d8744111b8f592/frontend/src/App.css#L257-L302) | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log | [README.md](#stage-5-local-state-and-events), [ai-log/etapa-05.md](ai-log/etapa-05.md) | F12, Console |
| S5-R8 | commit "Stage 5" pushed | [commit 54081cd](https://github.com/RaduD15/SafeInstal/commit/54081cdecd6604d3db1490b0c2d8744111b8f592) | commit history |



## Stage 6 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S6-R1 | npm run api starts, route shows JSON | [package.json#L11](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/package.json#L11), [db.json](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/db.json) | open localhost:3001/interventii |
| S6-R2 | data no longer in React code | [App.jsx#L10](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/src/App.jsx#L10) (useState([])) | read |
| S6-R3 | loading message while waiting | [App.jsx#L108](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/src/App.jsx#L108) | --delay 4000 |
| S6-R4 | error message when API is down | [App.jsx#L109-L113](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/src/App.jsx#L109-L113) | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env | [api.js#L2-L10](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/src/api.js#L2-L10), [.env.example](https://github.com/RaduD15/SafeInstal/blob/506e88db3f1134a5111fa4cc80553da3e3c91389/frontend/.env.example) | search for fetch |
| S6-R6 | README Stage 6 section + AI log | [README.md](#stage-6-data-from-a-mock-api), [ai-log/etapa-06.md](ai-log/etapa-06.md) | read |
| S6-R7 | commit "Stage 6" pushed | [commit 506e88d ](https://github.com/RaduD15/SafeInstal/commit/506e88db3f1134a5111fa4cc80553da3e3c91389) | commit history |

## Stage 7 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S7-R1 | controlled form: value + onChange on every field | [InterventieForm.jsx#L48-L70](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/components/InterventieForm.jsx#L48-L70) | read |
| S7-R2 | empty title shows an error, nothing is sent | [InterventieForm.jsx#L17-L22](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/components/InterventieForm.jsx#L17-L22) (valideaza) | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | [App.jsx#L43-L46](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/App.jsx#L43-L46) (handleAdd), [api.js#L5-L23](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/api.js#L5-L23) | add, refresh |
| S7-R4 | toggle and delete survive refresh | [App.jsx#L48-L65](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/App.jsx#L48-L65) | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | [InterventieForm.jsx#L24-L42](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/components/InterventieForm.jsx#L24-L42), [InterventieForm.jsx#L77](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/components/InterventieForm.jsx#L77) | --delay 3000; stop API and submit |
| S7-R6 | tw.json and the data-testid attributes from table 7.3 | [tw.json](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/tw.json), [InterventieCard.jsx#L11-L34](https://github.com/RaduD15/SafeInstal/blob/a8956014647c23a3ba8ec268a92f11a0c04e85b4/frontend/src/components/InterventieCard.jsx#L11-L34) | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | [README.md](#stage-7-form-and-validation), [ai-log/etapa-07.md](ai-log/etapa-07.md) | read |
| S7-R8 | commit "Stage 7" pushed | [commit a895601](https://github.com/RaduD15/SafeInstal/commit/a8956014647c23a3ba8ec268a92f11a0c04e85b4) | commit history |

## Stage 8 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S8-R1 | header navigation changes page without reload | [App.jsx#L12-L19](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/App.jsx#L12-L19), [Layout.jsx#L38-L45](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/components/Layout.jsx#L38-L45), [Layout.jsx#L60](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/components/Layout.jsx#L60) (Outlet) | click links, watch Network |
| S8-R2 | click on an item opens its detail page | [InterventieCard.jsx#L25](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/components/InterventieCard.jsx#L25), [InterventieDetaliuPage.jsx](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/pages/InterventieDetaliuPage.jsx) | click a title |
| S8-R3 | refresh on the detail URL works; missing id shows an error | [InterventieDetaliuPage.jsx#L8-L55](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/pages/InterventieDetaliuPage.jsx#L8-L55) | refresh /interventii/1, open /interventii/999 |
| S8-R4 | unknown URL shows the app 404 page | [App.jsx#L17](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/App.jsx#L17) (path="*"), [NotFoundPage.jsx](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/pages/NotFoundPage.jsx) | open /ceva |
| S8-R5 | each component has its .module.css; index.css only shared styles | [src/components](https://github.com/RaduD15/SafeInstal/tree/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/components), [src/pages](https://github.com/RaduD15/SafeInstal/tree/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/pages), [index.css](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/index.css) | read |
| S8-R6 | data-testid attributes from tables 7.3 and 8.2; detail route /interventii/:id | [Layout.jsx#L38](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/components/Layout.jsx#L38), [InterventieCard.jsx#L13-L41](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/components/InterventieCard.jsx#L13-L41), [InterventieDetaliuPage.jsx#L39-L65](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/pages/InterventieDetaliuPage.jsx#L39-L65), [NotFoundPage.jsx#L5](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/pages/NotFoundPage.jsx#L5), [App.jsx#L15](https://github.com/RaduD15/SafeInstal/blob/11fec46971c66a53666f1e2cc9278b61d7c21998/frontend/src/App.jsx#L15) | querySelector in the console |
| S8-R7 | README Stage 8 section + AI log | [README.md](#stage-8-routing-and-detail-page), [ai-log/etapa-08.md](ai-log/etapa-08.md) | read |
| S8-R8 | commit "Stage 8" pushed | [commit 11fec46](https://github.com/RaduD15/SafeInstal/commit/11fec46971c66a53666f1e2cc9278b61d7c21998) | commit history |

## Stage 9 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S9-R1 | npm run dev in backend/ starts the API on 3001 | [backend/package.json#L8-L9](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/backend/package.json#L8-L9), [server.js#L3-L7](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/backend/src/server.js#L3-L7) | run it, open /health |
| S9-R2 | all five routes answer with the right codes | [routes/interventii.js#L18-L72](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/backend/src/routes/interventii.js#L18-L72) | curl commands from README, `npm test` |
| S9-R3 | invalid data returns 400 with a clear message | [validation.js#L21-L59](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/backend/src/validation.js#L21-L59), [routes/interventii.js#L45-L48](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/backend/src/routes/interventii.js#L45-L48) | POST with empty title |
| S9-R4 | React app works with json-server removed | [frontend/package.json](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/frontend/package.json), [api.js#L10-L14](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/frontend/src/api.js#L10-L14) | stop everything but backend |
| S9-R5 | no CORS errors in the browser console | [app.js#L9](https://github.com/RaduD15/SafeInstal/blob/baea4f22de5f3038f3fdeee6f7f764b3e8684585/backend/src/app.js#L9) (cors) | open console |
| S9-R6 | README Stage 9 section + AI log | [README.md](#stage-9-own-backend), [ai-log/etapa-09.md](ai-log/etapa-09.md) | read |
| S9-R7 | commit "Stage 9" pushed | [commit baea4f2](https://github.com/RaduD15/SafeInstal/commit/baea4f22de5f3038f3fdeee6f7f764b3e8684585)| commit history |

## Stage 10 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S10-R1 | three tables with primary and foreign keys | [database/schema.sql#L17-L44](database/schema.sql#L17-L44) | read |
| S10-R2 | data survives server and container restart | [docker-compose.yml#L17-L21](docker-compose.yml#L17-L21) (volume) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | [routes/interventii.js#L11-L16](backend/src/routes/interventii.js#L11-L16) (SELECT_INTERVENTIE), [routes/categorii.js](backend/src/routes/categorii.js) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | [InterventieDetaliuPage.jsx#L53-L67](frontend/src/pages/InterventieDetaliuPage.jsx#L53-L67), [InterventieForm.jsx](frontend/src/components/InterventieForm.jsx) | try each |
| S10-R5 | no SQL built from client values | [routes/interventii.js](backend/src/routes/interventii.js) (all queries use ?) | search for ${ in queries |
| S10-R6 | .env not on GitHub, app user is not root | [.gitignore](.gitignore), [backend/.env.example](backend/.env.example) | repo file list |
| S10-R7 | compose up starts the DB, down -v resets it | [docker-compose.yml](docker-compose.yml) | run both |
| S10-R8 | README Stage 10 section + AI log | [README.md](#stage-10-mariadb-and-full-crud), [ai-log/etapa-10.md](ai-log/etapa-10.md) | read |
| S10-R9 | commit "Stage 10" pushed |[commit 17c3fc5](https://github.com/RaduD15/SafeInstal/commit/17c3fc5a7b59e1fe0bba670814d678c7cc5abcaa)  | commit history |

## Stage 11 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S11-R1 | register creates an account; password stored only as a bcrypt hash | [routes/auth.js#L29-L61](backend/src/routes/auth.js#L29-L61) | SELECT parola_hash FROM users |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | [routes/auth.js#L64-L78](backend/src/routes/auth.js#L64-L78) | wrong password, unknown email |
| S11-R3 | protected route returns 401 without token | [app.js#L23](backend/src/app.js#L23), [middleware/auth.js](backend/src/middleware/auth.js) | curl without header |
| S11-R4 | two users see different lists | [routes/interventii.js](backend/src/routes/interventii.js) (req.user.id) | log in as Ana, then Bogdan |
| S11-R5 | another user's item gives 404 on read, update and delete | [routes/interventii.js#L32-L44](backend/src/routes/interventii.js#L32-L44) (loadInterventie) | curl with Ana's token on Bogdan's id |
| S11-R6 | user_id comes only from req.user.id | [routes/interventii.js](backend/src/routes/interventii.js) | search for DEMO_USER_ID, req.body.user_id |
| S11-R7 | refresh keeps the session, logout closes it | [AuthContext.jsx#L12-L26](frontend/src/auth/AuthContext.jsx#L12-L26), [Layout.jsx#L21](frontend/src/components/Layout.jsx#L21) | refresh, then Ieșire |
| S11-R8 | README Stage 11 section + AI log | [README.md](#stage-11-authentication), [ai-log/etapa-11.md](ai-log/etapa-11.md) | read |
| S11-R9 | commit "Stage 11" pushed | [commit e211168](https://github.com/RaduD15/SafeInstal/commit/e211168acbfe59047b63aaf4be0ba8c99bcb85d5) | commit history |

## Stage 12 Checklist
| ID | Requirement | Where (permalink) | How to check |
| --- | --- | --- | --- |
| S12-R1 | on a clean clone, compose up --build starts all three services | [docker-compose.yml](docker-compose.yml), [backend/Dockerfile](backend/Dockerfile), [frontend/Dockerfile](frontend/Dockerfile) | clone, `cp .env.example .env`, `docker compose up --build` |
| S12-R2 | app opens on 8080 and login works | [docker-compose.yml#L34](docker-compose.yml#L34) (CORS_ORIGIN), [docker-compose.yml#L53](docker-compose.yml#L53) (VITE_API_URL) | open localhost:8080, log in as Ana |
| S12-R3 | refresh on a detail page is not a 404 | [frontend/nginx.conf#L9](frontend/nginx.conf#L9) (try_files) | refresh /interventii/1 |
| S12-R4 | data survives compose down + up | [docker-compose.yml#L18](docker-compose.yml#L18), [docker-compose.yml#L62](docker-compose.yml#L62) (db_data) | add an item, down, up, check |
| S12-R5 | .env.example in the repo, .env not | [.env.example](.env.example), [.gitignore#L2](.gitignore#L2) | repo file list |
| S12-R6 | package-lock.json committed for both projects | [backend/package-lock.json](backend/package-lock.json), [frontend/package-lock.json](frontend/package-lock.json) | repo file list |
| S12-R7 | README Stage 12 section + AI log | [README.md](#stage-12-docker-compose), [ai-log/etapa-12.md](ai-log/etapa-12.md) | read |
| S12-R8 | commit "Stage 12" pushed | [commit 25e476b](https://github.com/RaduD15/SafeInstal/commit/25e476b8bf732afa471f738695b84ef884b40e6a) | commit history |
