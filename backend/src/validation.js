// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile trebuie să fie identice cu PRIORITATI din frontend/src/constants.js
// și cu ENUM-ul din database/schema.sql
export const PRIORITATI = ["mica", "medie", "mare"];
const TITLU_MAX = 100;
const DESCRIERE_MAX = 500;

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaInterventie(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.prioritate !== undefined) {
    const p = body.prioritate ?? "medie";
    if (!PRIORITATI.includes(p)) {
      erori.push(`prioritate trebuie să fie una din: ${PRIORITATI.join(", ")}`);
    } else {
      date.prioritate = p;
    }
  }

  if (body.rezolvata !== undefined) {
    if (typeof body.rezolvata !== "boolean") {
      erori.push("rezolvata trebuie să fie true sau false");
    } else {
      date.rezolvata = body.rezolvata;
    }
  } else if (!partial) {
    date.rezolvata = false;
  }

  // null sau lipsă înseamnă fără categorie
  if (!partial || body.categorie_id !== undefined) {
    const c = body.categorie_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      erori.push("categorie_id trebuie să fie un id valid sau null");
    } else {
      date.categorie_id = c;
    }
  }

  // descriere opțională; textul gol sau null înseamnă fără descriere
  if (!partial || body.descriere !== undefined) {
    const d = body.descriere ?? null;
    if (d !== null && typeof d !== "string") {
      erori.push("descriere trebuie să fie text");
    } else if (d !== null && d.trim().length > DESCRIERE_MAX) {
      erori.push(`descriere are maximum ${DESCRIERE_MAX} de caractere`);
    } else {
      date.descriere = d === null || d.trim() === "" ? null : d.trim();
    }
  }

  // Orice alt câmp trimis (id, user_id...) nu ajunge în `date`: listă albă
  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
