# Stage 11: AI log

## Tools
- Claude

## Conversations
- Local Claude Code session (no public share link)

## Key requests

### 1. Accounts on the server
- **Asked**: I asked Claude to implement stage 11 following the guide, adapted to SafeInstal.
- **Got**: `bcryptjs` and `jsonwebtoken`; `routes/auth.js` with `POST /auth/register`, `POST /auth/login` and `GET /auth/me`; `middleware/auth.js` with `requireAuth`, placed in front of `/interventii` in `app.js`; the `JWT_SECRET` check in `server.js`; `JWT_SECRET` and `JWT_EXPIRES_IN` in `backend/.env.example`.
- **Changed or rejected**: The register route also limits the name length and the password to at most 72 characters, because bcrypt only uses the first 72 bytes. The real secret in my local `backend/.env` was generated with `crypto.randomBytes(48)`; the value in `.env.example` is public and only a placeholder.

### 2. Ownership of the data
- **Asked**: I asked for every intervention to belong to the user who created it.
- **Got**: `DEMO_USER_ID` replaced by `req.user.id` in all five queries of `routes/interventii.js`, and `schema.sql` with two demo users (Ana and Bogdan, password `parola123` stored as a bcrypt hash) and different interventions for each.
- **Changed or rejected**: Ana got the first four interventions and Bogdan the other three. A `user_id` sent by the client is ignored, because the validation keeps only the known fields.

### 3. The frontend
- **Asked**: I asked for login, register, logout and private pages in React.
- **Got**: the token in `api.js` (saved in `localStorage`, sent automatically, logout on 401), `auth/AuthContext.jsx`, `auth/ProtectedRoute.jsx`, `LoginPage`, `RegisterPage` and `AuthForm.module.css`, the routes split into public and private in `App.jsx`, and the user name with the "Ieșire" button in the header.
- **Changed or rejected**: The login and register pages follow the app's design (big title, filled fields). The header shows the first letter of the name as an avatar. The login page has a button that fills in the demo account. The register fields also got `data-testid` attributes.

### 4. Testing
- **Got**: the backend tests now log in before every request (10 tests: register stores only a `$2b$` hash, the same 401 message for a wrong password and an unknown email, 401 without a token or with a forged one, separate lists, 404 on another user's item for GET/PATCH/DELETE, an ignored `user_id`, plus the tests from stages 9 and 10). The curl commands from the guide gave the expected codes, and the server refused to start without `JWT_SECRET`. A headless browser test checked the redirect to `/login`, the return to the requested page after login, that a reload keeps the session, logout, the separate lists of Ana and Bogdan, the 404 on another user's item and the 409 for an email already used.

## What I learned / what did not work
I learned that a password is never decrypted: bcrypt hashes it with a random salt, and login only compares. A JWT is signed, not encrypted, so anyone can read it but nobody can change it without the secret; that is why the user id is taken only from the token and never from the request. Another user's item answers 404, not 403, so its existence is not confirmed. On the frontend, a context keeps the current user, private routes redirect to `/login` and remember the requested page, and `/auth/me` checks a saved token after a reload. Keeping the token in `localStorage` is simple but readable by any script in the page, so a real application would use an httpOnly cookie.
