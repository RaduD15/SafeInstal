// Testează API-ul ca programul de verificare (tabelele 9.4 și 10.5): rulează cu `npm test`.
// Are nevoie de baza de date pornită (docker compose up -d) și de backend/.env.
// app.js e separat de server.js, deci aplicația pornește aici pe un port liber, ales de sistem.
import "dotenv/config";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { pool } from "../src/db.js";

let server;
let base;
const create = []; // id-urile create de teste, șterse la final

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  if (create.length) await pool.query("DELETE FROM interventii WHERE id IN (?)", [create]);
  server.close();
  await pool.end();
});

function cerere(path, method = "GET", body) {
  return fetch(`${base}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function adauga(body) {
  const res = await cerere("/interventii", "POST", body);
  const json = await res.json();
  if (res.status === 201) create.push(json.id);
  return { res, json };
}

test("S9-R2 / S10-R3: GET, POST, GET, PATCH, DELETE, apoi GET dă 404; categoria vine prin JOIN", async () => {
  let res = await cerere("/interventii");
  assert.equal(res.status, 200);
  const lista = await res.json();
  assert.ok(lista.some((i) => typeof i.categorie_nume === "string"));
  assert.equal(typeof lista[0].rezolvata, "boolean");

  const { res: post, json: creata } = await adauga({ titlu: "Din test", rezolvata: false, prioritate: "mare", categorie_id: 1 });
  assert.equal(post.status, 201);
  assert.equal(creata.titlu, "Din test");
  assert.equal(creata.categorie_nume, "Instalații sanitare");
  assert.equal(creata.rezolvata, false);

  res = await cerere(`/interventii/${creata.id}`);
  assert.equal(res.status, 200);

  res = await cerere(`/interventii/${creata.id}`, "PATCH", { rezolvata: true, categorie_id: null, titlu: "Editat" });
  assert.equal(res.status, 200);
  const editata = await res.json();
  assert.equal(editata.rezolvata, true);
  assert.equal(editata.titlu, "Editat");
  assert.equal(editata.categorie_nume, null);

  res = await cerere(`/interventii/${creata.id}`, "DELETE");
  assert.equal(res.status, 204);

  res = await cerere(`/interventii/${creata.id}`);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "Intervenția nu există" });
});

test("S9-R3: date invalide dau 400 cu { error }", async () => {
  const invalide = [
    {},
    { titlu: "" },
    { titlu: "x", prioritate: "urgenta" },
    { titlu: "x", rezolvata: "da" },
    { titlu: "x", categorie_id: "1" },
    { titlu: "x", descriere: 5 },
  ];
  for (const body of invalide) {
    const res = await cerere("/interventii", "POST", body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(typeof (await res.json()).error, "string");
  }
  assert.equal((await cerere("/interventii/1", "PATCH", { titlu: "   " })).status, 400);
  assert.equal((await cerere("/interventii/1", "PATCH", { necunoscut: 1 })).status, 400);
});

test("cheie străină: o categorie inexistentă dă 400, nu 500", async () => {
  const { res, json } = await adauga({ titlu: "Lab", categorie_id: 99999 });
  assert.equal(res.status, 400);
  assert.deepEqual(json, { error: "Categoria nu există" });
});

test("S10-R5: SQL injection se salvează ca text, iar id-ul cu SQL nu trece", async () => {
  const titlu = `x'); DROP TABLE interventii; -- "ghilimele"; ok`;
  const { res, json } = await adauga({ titlu });
  assert.equal(res.status, 201);
  assert.equal(json.titlu, titlu);

  const citita = await (await cerere(`/interventii/${json.id}`)).json();
  assert.equal(citita.titlu, titlu);
  assert.equal((await cerere("/interventii")).status, 200); // tabela există în continuare

  assert.notEqual((await cerere("/interventii/1%20OR%201=1")).status, 200);
});

test("id invalid dă 400, rută necunoscută dă 404, JSON stricat dă 400", async () => {
  assert.equal((await cerere("/interventii/abc")).status, 400);
  assert.equal((await cerere("/interventii/1.5")).status, 400);
  assert.equal((await cerere("/nu-exista")).status, 404);
  const res = await cerere("/interventii", "POST", "{ stricat");
  assert.equal(res.status, 400);
  assert.equal(typeof (await res.json()).error, "string");
});

test("lista albă: id-ul, user_id și câmpurile necunoscute trimise de client sunt ignorate", async () => {
  const { json } = await adauga({ id: 999999, user_id: 42, titlu: "  Spații  ", descriere: "  ", admin: true });
  assert.notEqual(json.id, 999999);
  assert.equal(json.titlu, "Spații");
  assert.equal(json.descriere, null);
  assert.equal(json.admin, undefined);
  assert.equal(json.prioritate, "medie");
  assert.equal(json.rezolvata, false);
});

test("S10-R3: GET /categorii întoarce categoriile din baza de date", async () => {
  const res = await cerere("/categorii");
  assert.equal(res.status, 200);
  const nume = (await res.json()).map((c) => c.nume);
  assert.ok(nume.includes("Instalații sanitare"));
});

test("S9-R5: CORS permite originea frontendului", async () => {
  const res = await cerere("/health");
  assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.deepEqual(await res.json(), { status: "ok" });
});
