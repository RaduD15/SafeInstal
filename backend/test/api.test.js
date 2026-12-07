// Testează API-ul ca programul de verificare (tabelele 9.4, 10.5 și 11.3): rulează cu `npm test`.
// Are nevoie de baza de date pornită (docker compose up -d) și de backend/.env (cu JWT_SECRET).
// app.js e separat de server.js, deci aplicația pornește aici pe un port liber, ales de sistem.
import "dotenv/config";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import { pool } from "../src/db.js";

let server;
let base;
const emailuri = []; // conturile create de teste; ștergerea lor șterge în cascadă și intervențiile
let A; // { token, user } pentru primul utilizator de test
let B; // pentru al doilea

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
  A = await inregistreaza("Test A");
  B = await inregistreaza("Test B");
});

after(async () => {
  if (emailuri.length) await pool.query("DELETE FROM users WHERE email IN (?)", [emailuri]);
  server.close();
  await pool.end();
});

function cerere(path, method = "GET", body, token) {
  return fetch(`${base}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Origin: "http://localhost:5173",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function inregistreaza(nume) {
  const email = `test.${Date.now()}.${Math.random().toString(36).slice(2)}@safeinstal.test`;
  emailuri.push(email);
  const res = await cerere("/auth/register", "POST", { nume, email, parola: "parola-test-123" });
  assert.equal(res.status, 201);
  return res.json();
}

async function adauga(body, token = A.token) {
  const res = await cerere("/interventii", "POST", body, token);
  return { res, json: await res.json() };
}

test("S11-R1: înregistrarea creează contul, iar în baza de date parola e doar hash bcrypt", async () => {
  assert.equal(typeof A.token, "string");
  assert.equal(A.token.split(".").length, 3);
  assert.deepEqual(Object.keys(A.user).sort(), ["email", "id", "nume"]); // fără hash în răspuns

  const [rows] = await pool.query("SELECT parola_hash FROM users WHERE id = ?", [A.user.id]);
  assert.match(rows[0].parola_hash, /^\$2b\$10\$/);
  assert.ok(!rows[0].parola_hash.includes("parola-test-123"));

  const me = await cerere("/auth/me", "GET", undefined, A.token);
  assert.equal(me.status, 200);
  assert.deepEqual(await me.json(), A.user);
});

test("înregistrare: date invalide dau 400, email folosit dă 409", async () => {
  for (const body of [
    { email: "x@y.ro", parola: "parola123" },
    { nume: "X", email: "fara-arond", parola: "parola123" },
    { nume: "X", email: "x@y.ro", parola: "scurta" },
  ]) {
    assert.equal((await cerere("/auth/register", "POST", body)).status, 400, JSON.stringify(body));
  }
  const dublura = await cerere("/auth/register", "POST", { nume: "X", email: A.user.email.toUpperCase(), parola: "parola123" });
  assert.equal(dublura.status, 409);
});

test("S11-R2: parolă greșită și email inexistent dau 401 cu același mesaj", async () => {
  const gresita = await cerere("/auth/login", "POST", { email: A.user.email, parola: "gresita" });
  const inexistent = await cerere("/auth/login", "POST", { email: "nimeni@safeinstal.test", parola: "parola-test-123" });
  assert.equal(gresita.status, 401);
  assert.equal(inexistent.status, 401);
  assert.deepEqual(await gresita.json(), await inexistent.json());

  const corect = await cerere("/auth/login", "POST", { email: A.user.email, parola: "parola-test-123" });
  assert.equal(corect.status, 200);
  assert.equal((await corect.json()).user.id, A.user.id);
});

test("S11-R3: fără token, cu token invalid sau semnat cu alt secret: 401", async () => {
  assert.equal((await cerere("/interventii")).status, 401);
  assert.equal((await cerere("/interventii", "GET", undefined, "nu.e.token")).status, 401);
  const fals = jwt.sign({ sub: A.user.id }, "alt-secret-de-cel-putin-32-de-caractere!!");
  assert.equal((await cerere("/interventii", "GET", undefined, fals)).status, 401);
  assert.equal((await cerere("/auth/me")).status, 401);
});

test("S11-R4 / S11-R5: liste separate și 404 pe elementul altui utilizator", async () => {
  const { json: aCuiA } = await adauga({ titlu: "Doar a lui A", categorie_id: 1 });
  const listaB = await (await cerere("/interventii", "GET", undefined, B.token)).json();
  assert.ok(!listaB.some((i) => i.id === aCuiA.id));
  const listaA = await (await cerere("/interventii", "GET", undefined, A.token)).json();
  assert.ok(listaA.some((i) => i.id === aCuiA.id));

  assert.equal((await cerere(`/interventii/${aCuiA.id}`, "GET", undefined, B.token)).status, 404);
  assert.equal((await cerere(`/interventii/${aCuiA.id}`, "PATCH", { titlu: "furat" }, B.token)).status, 404);
  assert.equal((await cerere(`/interventii/${aCuiA.id}`, "DELETE", undefined, B.token)).status, 404);
  const tot = await (await cerere(`/interventii/${aCuiA.id}`, "GET", undefined, A.token)).json();
  assert.equal(tot.titlu, "Doar a lui A"); // neatins de B
});

test("S11-R6: un user_id trimis de client e ignorat; contează doar token-ul", async () => {
  const { res, json } = await adauga({ titlu: "Încercare", user_id: B.user.id }, A.token);
  assert.equal(res.status, 201);
  assert.equal((await cerere(`/interventii/${json.id}`, "GET", undefined, B.token)).status, 404);
  const [rows] = await pool.query("SELECT user_id FROM interventii WHERE id = ?", [json.id]);
  assert.equal(rows[0].user_id, A.user.id);
});

test("S9-R2 / S10-R3: GET, POST, GET, PATCH, DELETE, apoi GET dă 404; categoria vine prin JOIN", async () => {
  const { res: post, json: creata } = await adauga({ titlu: "Din test", rezolvata: false, prioritate: "mare", categorie_id: 1 });
  assert.equal(post.status, 201);
  assert.equal(creata.categorie_nume, "Instalații sanitare");

  let res = await cerere(`/interventii/${creata.id}`, "GET", undefined, A.token);
  assert.equal(res.status, 200);

  res = await cerere(`/interventii/${creata.id}`, "PATCH", { rezolvata: true, categorie_id: null, titlu: "Editat" }, A.token);
  assert.equal(res.status, 200);
  const editata = await res.json();
  assert.equal(editata.rezolvata, true);
  assert.equal(editata.categorie_nume, null);

  assert.equal((await cerere(`/interventii/${creata.id}`, "DELETE", undefined, A.token)).status, 204);
  res = await cerere(`/interventii/${creata.id}`, "GET", undefined, A.token);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "Intervenția nu există" });
});

test("S9-R3: date invalide dau 400; categorie inexistentă dă 400, nu 500", async () => {
  for (const body of [{}, { titlu: "" }, { titlu: "x", prioritate: "urgenta" }, { titlu: "x", rezolvata: "da" }, { titlu: "x", categorie_id: "1" }]) {
    const { res, json } = await adauga(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(typeof json.error, "string");
  }
  const { res, json } = await adauga({ titlu: "Lab", categorie_id: 99999 });
  assert.equal(res.status, 400);
  assert.deepEqual(json, { error: "Categoria nu există" });
});

test("S10-R5: SQL injection se salvează ca text, iar id-ul cu SQL nu trece", async () => {
  const titlu = `x'); DROP TABLE interventii; -- "ghilimele"; ok`;
  const { res, json } = await adauga({ titlu });
  assert.equal(res.status, 201);
  assert.equal(json.titlu, titlu);
  assert.equal((await cerere("/interventii", "GET", undefined, A.token)).status, 200);
  assert.notEqual((await cerere("/interventii/1%20OR%201=1", "GET", undefined, A.token)).status, 200);
});

test("rute publice: /categorii, /health cu CORS; rută necunoscută 404; JSON stricat 400", async () => {
  const cat = await cerere("/categorii");
  assert.equal(cat.status, 200);
  assert.ok((await cat.json()).some((c) => c.nume === "Instalații sanitare"));

  const h = await cerere("/health");
  assert.equal(h.headers.get("access-control-allow-origin"), "http://localhost:5173");

  assert.equal((await cerere("/nu-exista")).status, 404);
  assert.equal((await cerere("/auth/login", "POST", "{ stricat")).status, 400);
});
