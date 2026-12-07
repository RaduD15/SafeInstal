import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import InterventieForm from "../components/InterventieForm.jsx";
import { deleteInterventie, fetchCategorii, fetchInterventie, updateInterventie } from "../api.js";
import { ETICHETE_PRIORITATE } from "../constants.js";
import styles from "./InterventieDetaliuPage.module.css";

function Inapoi() {
  return (
    <Link to="/" viewTransition className={styles.back}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Înapoi la listă
    </Link>
  );
}

export default function InterventieDetaliuPage() {
  const { id } = useParams(); // text din URL, de exemplu "3"
  const navigate = useNavigate();
  const [interventie, setInterventie] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  // Se reîncarcă dacă se schimbă id-ul din adresă; elementul și categoriile vin în paralel
  useEffect(() => {
    let ignore = false;

    Promise.all([fetchInterventie(id), fetchCategorii()])
      .then(([dateInterventie, dateCategorii]) => {
        if (!ignore) {
          setInterventie(dateInterventie);
          setCategorii(dateCategorii);
          setError(null); // o eroare de la un id anterior nu mai este valabilă
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD: PATCH, apoi se afișează ce a întors serverul
  async function handleSave(modificari) {
    const actualizata = await updateInterventie(interventie.id, modificari);
    setInterventie(actualizata);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${interventie.titlu}”?`)) return;
    try {
      await deleteInterventie(interventie.id);
      navigate("/", { viewTransition: true }); // pagina elementului nu mai există
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className={styles.detail}>
        <p className="info loading" data-testid="loading">
          Se încarcă intervenția...
        </p>
      </div>
    );
  }

  if (error && !interventie) {
    return (
      <div className={styles.detail}>
        <Inapoi />
        <section className="panel">
          <h1 className={styles.errorTitle}>Intervenția nu a fost găsită.</h1>
          <p className="error" role="alert" data-testid="error">
            Intervenția nu a putut fi încărcată: {error}
          </p>
        </section>
      </div>
    );
  }

  if (editare) {
    return (
      <div className={styles.detail} data-testid="detail">
        <Inapoi />
        <section className={`panel ${styles.editPanel}`}>
          <div className="panel-head">
            <h2>Editează intervenția</h2>
          </div>
          <InterventieForm
            categorii={categorii}
            initial={interventie}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button type="button" className={styles.cancel} onClick={() => setEditare(false)}>
            Renunță
          </button>
        </section>
      </div>
    );
  }

  return (
    <article className={styles.detail} data-testid="detail">
      <Inapoi />

      <header className={styles.head}>
        <p className={styles.eyebrow}>
          INT-{String(interventie.id).padStart(3, "0")}
          {interventie.categorie_nume && ` · ${interventie.categorie_nume}`}
        </p>
        <h1
          className={interventie.rezolvata ? `${styles.title} ${styles.done}` : styles.title}
          data-testid="detail-title"
        >
          {interventie.titlu}
        </h1>
        <div className={styles.tags}>
          <span className={`badge badge-${interventie.prioritate}`}>
            Prioritate {ETICHETE_PRIORITATE[interventie.prioritate]?.toLowerCase()}
          </span>
          <span className={interventie.rezolvata ? `${styles.status} ${styles.resolved}` : styles.status}>
            {interventie.rezolvata ? "Rezolvată" : "În lucru"}
          </span>
        </div>
      </header>

      {interventie.descriere && <p className={styles.description}>{interventie.descriere}</p>}

      <dl className={styles.fields}>
        <div>
          <dt>Categorie</dt>
          <dd>{interventie.categorie_nume ?? "Fără categorie"}</dd>
        </div>
        <div>
          <dt>Prioritate</dt>
          <dd>{ETICHETE_PRIORITATE[interventie.prioritate]}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{interventie.rezolvata ? "Rezolvată" : "În lucru"}</dd>
        </div>
        <div>
          <dt>Creată la</dt>
          <dd>{new Date(interventie.created_at).toLocaleString("ro-RO")}</dd>
        </div>
      </dl>

      {error && (
        <p className="error" role="alert" data-testid="error">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <button className="btn" onClick={() => setEditare(true)} data-testid="detail-edit">
          Editează
        </button>
        <button className="btn-danger" onClick={handleDelete} data-testid="detail-delete">
          Șterge intervenția
        </button>
      </div>
    </article>
  );
}
