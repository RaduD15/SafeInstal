# Stage 10: AI log

## Tools
- Claude

## Conversations
- Local Claude Code session (no public share link)

## Key requests

### 1. MariaDB in Docker and the schema
- **Asked**: I asked Claude to implement stage 10 following the guide, adapted to SafeInstal.
- **Got**: `docker-compose.yml` (MariaDB 11.4, a volume for the data, `schema.sql` mounted in `docker-entrypoint-initdb.d`, a healthcheck), the root `.env.example` and `.gitignore`, and `database/schema.sql` with `users`, `categorii` and `interventii` (primary keys, foreign keys with `ON DELETE CASCADE` / `SET NULL`, `ENUM` for the priority, `BOOLEAN` for `rezolvata`) and the test data.
- **Changed or rejected**: The categories are Instalații sanitare, Instalații termice and Întreținere. I kept the `descriere` column, so the detail page still shows a description, and added one intervention without a category to see the `LEFT JOIN` keep it. A local MariaDB service already used port 3306 on my computer, so my own `.env` files use `DB_PORT=3307`; the `.env.example` files keep 3306.

### 2. The backend on the database
- **Asked**: I asked for the in-memory array to be replaced by the database.
- **Got**: `db.js` (a `mysql2` connection pool), `server.js` that loads `.env` with `dotenv` and runs `SELECT 1` before listening, the routes rewritten with `?` placeholders and a `SELECT ... LEFT JOIN categorii` reused for the list, the detail and the answers to POST and PATCH, the `/categorii` route, `categorie_id` in the validation, and the foreign key error turned into 400.
- **Changed or rejected**: In PATCH, the column names come only from the validated keys, never from the client, and the values stay parameters. An empty description is stored as `NULL`.

### 3. Editing in the interface
- **Asked**: I asked for the missing CRUD operation, editing, on the detail page.
- **Got**: `InterventieForm` with initial values, a category select, a description field, the "Rezolvată" checkbox in edit mode and `onSubmit` instead of `onAdd`; the detail page with a view mode and an edit mode, and delete with confirmation; the category label on the card; `fetchCategorii` in `api.js`; `tw.json` with `categorie_id` and `categories`.

### 4. Testing
- **Got**: the backend tests now run on the database (8 tests: CRUD, invalid data, unknown category, SQL injection, `GET /interventii/1 OR 1=1`, white list, `/categorii`, CORS). A headless browser test added, opened, edited and deleted an intervention from the interface and checked the database after each step. Data survived restarting the server and `docker compose down` / `up -d`, and `down -v` brought back the data from `schema.sql`.

## What I learned / what did not work
I learned how to run a database in a container with Docker Compose, why the schema runs only once (only while the volume is empty) and how `down -v` resets it. I understood why a connection pool is faster than one connection per request, why `BOOLEAN` comes back as 0 or 1, and how a `LEFT JOIN` brings the category name while keeping the rows without a category. Parameterized queries keep the user's data out of the SQL text, so an SQL injection attempt is stored as plain text. Port 3306 was already taken by a local MariaDB, which I solved by publishing the container on 3307 in my local `.env` files.
