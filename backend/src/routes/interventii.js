import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaInterventie } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_INTERVENTIE = `
  SELECT i.id, i.titlu, i.descriere, i.rezolvata, i.prioritate, i.categorie_id,
         c.nume AS categorie_nume, i.created_at
  FROM interventii i
  LEFT JOIN categorii c ON c.id = i.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapInterventie(row) {
  return { ...row, rezolvata: Boolean(row.rezolvata) };
}

async function getInterventie(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_INTERVENTIE} WHERE i.id = ? AND i.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapInterventie(rows[0]) : null;
}

// Validează :id și încarcă elementul, sau răspunde cu 400 / 404
async function loadInterventie(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const interventie = await getInterventie(id, DEMO_USER_ID);
  if (!interventie) {
    res.status(404).json({ error: "Intervenția nu există" });
    return null;
  }
  return interventie;
}

// GET /interventii (întâi cele nerezolvate, apoi cele mai noi)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_INTERVENTIE} WHERE i.user_id = ? ORDER BY i.rezolvata ASC, i.created_at DESC, i.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapInterventie));
});

// GET /interventii/:id
router.get("/:id", async (req, res) => {
  const interventie = await loadInterventie(req, res);
  if (interventie) res.json(interventie);
});

// POST /interventii
router.post("/", async (req, res) => {
  const { erori, date } = valideazaInterventie(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO interventii (user_id, categorie_id, titlu, descriere, rezolvata, prioritate)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [DEMO_USER_ID, date.categorie_id, date.titlu, date.descriere, date.rezolvata, date.prioritate]
  );
  res.status(201).json(await getInterventie(result.insertId, DEMO_USER_ID));
});

// PATCH /interventii/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const interventie = await loadInterventie(req, res);
  if (!interventie) return;

  const { erori, date } = valideazaInterventie(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaInterventie
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  // Numele coloanelor vin din lista albă, nu de la client; valorile rămân parametri
  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE interventii SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), interventie.id, DEMO_USER_ID]
  );
  res.json(await getInterventie(interventie.id, DEMO_USER_ID));
});

// DELETE /interventii/:id
router.delete("/:id", async (req, res) => {
  const interventie = await loadInterventie(req, res);
  if (!interventie) return;
  await pool.query("DELETE FROM interventii WHERE id = ? AND user_id = ?", [
    interventie.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;
