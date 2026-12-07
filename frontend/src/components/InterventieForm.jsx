import { useState } from "react";
import { PRIORITATI } from "../constants.js";
import styles from "./InterventieForm.module.css";

const TITLU_MAX = 100;
const DESCRIERE_MAX = 500;
const GOL = { titlu: "", prioritate: "medie", categorie_id: null, descriere: "", rezolvata: false };

// Formular controlat, folosit și la adăugare (pagina cu lista), și la editare (pagina de detaliu)
export default function InterventieForm({
  categorii = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă intervenția",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu);
  const [prioritate, setPrioritate] = useState(initial.prioritate);
  const [categorieId, setCategorieId] = useState(initial.categorie_id);
  const [descriere, setDescriere] = useState(initial.descriere ?? ""); // null din baza de date -> ""
  const [rezolvata, setRezolvata] = useState(initial.rezolvata);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul este obligatoriu.";
    if (t.length > TITLU_MAX) return `Titlul are maximum ${TITLU_MAX} de caractere.`;
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault(); // oprește reîncărcarea paginii
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await onSubmit({
        titlu: titlu.trim(),
        prioritate,
        categorie_id: categorieId,
        descriere: descriere.trim() || null,
        rezolvata,
      });
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setPrioritate(GOL.prioritate);
        setCategorieId(GOL.categorie_id);
        setDescriere(GOL.descriere);
        setRezolvata(GOL.rezolvata);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Titlu
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Scurgere țeavă baie"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>
      <label>
        Prioritate
        <select
          value={prioritate}
          onChange={(e) => setPrioritate(e.target.value)}
          data-testid="form-prioritate"
        >
          {PRIORITATI.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Categorie
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          value={categorieId ?? ""}
          onChange={(e) => setCategorieId(e.target.value === "" ? null : Number(e.target.value))}
          data-testid="form-categorie_id"
        >
          <option value="">Fără categorie</option>
          {categorii.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>
      <label>
        Descriere
        <textarea
          value={descriere}
          onChange={(e) => setDescriere(e.target.value)}
          placeholder="Opțional: detalii pentru tehnician"
          maxLength={DESCRIERE_MAX}
          rows={3}
          data-testid="form-descriere"
        />
      </label>
      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={rezolvata}
            onChange={(e) => setRezolvata(e.target.checked)}
            data-testid="form-rezolvata"
          />
          Rezolvată
        </label>
      )}
      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}
      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
