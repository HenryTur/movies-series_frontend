import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Button, Field, Icon, Poster } from "../components/ui";

type Tab = "login" | "register";

function validate(tab: Tab, username: string, email: string, password: string): string | null {
  if (!username.trim()) return "Anna käyttäjänimi.";

  if (tab === "login") {
    return password ? null : "Anna salasana.";
  }

  if (username.trim().length < 3 || username.trim().length > 50)
    return "Käyttäjänimen pituuden on oltava 3-50 merkkiä.";
  if (!/^\S+@\S+\.\S+$/.test(email.trim()))
    return "Anna kelvollinen sähköpostiosoite.";
  if (password.length < 8)
    return "Salasanan tulee olla vähintään 8 merkkiä.";
  if (password.length > 100)
    return "Salasana saa olla enintään 100 merkkiä.";

  return null;
}

export function LoginPage() {
  const { user, login, register, sessionExpired } = useAuth();
  const location = useLocation();
  const [tab, setTab] = useState<Tab>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? "/";

  // Kirjautunut käyttäjä ei näe lomaketta; onnistunut kirjautuminen ohjaa tänne
  if (user) return <Navigate to={from} replace />;

  function switchTab(next: Tab) {
    setTab(next);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const problem = validate(tab, username, email, password);
    if (problem) {
      setError(problem);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      if (tab === "login") await login(username.trim(), password);
      else await register(username.trim(), email.trim(), password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Tapahtui odottamaton virhe. Yritä uudelleen.");
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-art">
        <Poster pos="0% 0%" />
        <div className="auth-quote">
          <span className="eyebrow">Sinun tarinasi alkaa tästä</span>
          <h1>Löydä seuraava<br />suosikkisi.</h1>
          <p>Tallenna, arvioi ja jaa elämyksiä.</p>
        </div>
      </section>

      <section className="auth-form">
        <div className="auth-mobile-brand">
          <span className="brand-mark"><Icon name="film" /></span> Kinokaari
        </div>
        <div className="form-shell">
          <span className="eyebrow">Tervetuloa takaisin</span>
          <h2>{tab === "login" ? "Kirjaudu sisään" : "Luo käyttäjätili"}</h2>

          {sessionExpired && (
            <div className="banner warning"><b>Istunto vanheni, kirjaudu uudelleen.</b></div>
          )}

          <div className="tabs wide">
            <button className={tab === "login" ? "active" : ""} onClick={() => switchTab("login")} type="button">Kirjaudu</button>
            <button className={tab === "register" ? "active" : ""} onClick={() => switchTab("register")} type="button">Rekisteröidy</button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <Field label="Käyttäjänimi" placeholder="esim. aino.l" value={username} onChange={setUsername} autoComplete="username" />
            {tab === "register" && (
              <Field label="Sähköposti" placeholder="aino@esimerkki.fi" type="email" value={email} onChange={setEmail} autoComplete="email" />
            )}
            <Field
              label="Salasana"
              placeholder="Vähintään 8 merkkiä"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              hint={tab === "register" ? "Käytä vähintään 8 merkkiä." : undefined}
            />
            {error && <div className="inline-error" role="alert">{error}</div>}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Odota…" : tab === "login" ? "Kirjaudu sisään" : "Luo tili"}
            </Button>
          </form>

          <p className="terms">Jatkamalla hyväksyt käyttöehdot ja tietosuojaselosteen.</p>
        </div>
      </section>
    </main>
  );
}