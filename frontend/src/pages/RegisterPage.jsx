import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const PAROLA_MIN = 8;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function valideaza() {
    if (!nume.trim()) return "Numele este obligatoriu.";
    if (!email.includes("@")) return "Email invalid.";
    if (parola.length < PAROLA_MIN) return `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere.`;
    if (parola !== confirmare) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await register(nume.trim(), email, parola);
      navigate("/", { replace: true });
    } catch (err) {
      setEroare(err.message); // de exemplu 409: email deja folosit
    } finally {
      setTrimite(false);
    }
  }

  return (
    <section className={styles.wrap}>
      <p className={styles.eyebrow}>SafeInstal</p>
      <h1 className={styles.title}>Cont nou.</h1>
      <p className={styles.lead}>Fiecare cont își vede doar propriile intervenții.</p>

      <div className={`panel ${styles.card}`}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Nume
            <input
              type="text"
              value={nume}
              onChange={(e) => setNume(e.target.value)}
              autoComplete="name"
              data-testid="register-nume"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="nume@exemplu.ro"
              data-testid="register-email"
            />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              autoComplete="new-password"
              placeholder={`Minimum ${PAROLA_MIN} caractere`}
              data-testid="register-password"
            />
          </label>
          <label>
            Confirmă parola
            <input
              type="password"
              value={confirmare}
              onChange={(e) => setConfirmare(e.target.value)}
              autoComplete="new-password"
              data-testid="register-confirm"
            />
          </label>
          {eroare && (
            <p className="error" role="alert" data-testid="register-error">
              {eroare}
            </p>
          )}
          <button type="submit" className="btn" disabled={trimite} data-testid="register-submit">
            {trimite ? "Se creează..." : "Creează cont"}
          </button>
        </form>
      </div>

      <p className={styles.alt}>
        Ai deja cont? <Link to="/login" viewTransition>Autentifică-te</Link>
      </p>
    </section>
  );
}
