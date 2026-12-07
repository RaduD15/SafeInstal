import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const DEMO = { email: "ana@safeinstal.local", parola: "parola123" };

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  // Pagina pe care utilizatorul a încercat să o deschidă înainte de redirecționare
  const destinatie = location.state?.from?.pathname || "/";
  if (user) return <Navigate to={destinatie} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Completează email-ul și parola.");
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await login(email, parola);
      navigate(destinatie, { replace: true });
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <section className={styles.wrap}>
      <p className={styles.eyebrow}>SafeInstal</p>
      <h1 className={styles.title}>Bine ai revenit.</h1>
      <p className={styles.lead}>Intră în cont ca să-ți vezi intervențiile.</p>

      <div className={`panel ${styles.card}`}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="nume@exemplu.ro"
              data-testid="login-email"
            />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              autoComplete="current-password"
              data-testid="login-password"
            />
          </label>
          {eroare && (
            <p className="error" role="alert" data-testid="login-error">
              {eroare}
            </p>
          )}
          <button type="submit" className="btn" disabled={trimite} data-testid="login-submit">
            {trimite ? "Se verifică..." : "Intră în cont"}
          </button>
        </form>
      </div>

      <p className={styles.alt}>
        Nu ai cont? <Link to="/register" viewTransition>Creează unul</Link>
      </p>
      <button
        type="button"
        className={styles.demo}
        onClick={() => {
          setEmail(DEMO.email);
          setParola(DEMO.parola);
        }}
      >
        Cont demo: {DEMO.email} / {DEMO.parola}
      </button>
    </section>
  );
}
