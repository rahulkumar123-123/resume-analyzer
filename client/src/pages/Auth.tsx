import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { fetchConfig, googleLogin, login, register } from "../api/account";
import { errorMessage } from "../api/client";
import { useAsync } from "../lib/useAsync";
import { Session, useAuthStore } from "../store/authStore";
import GoogleButton from "../components/GoogleButton";
import Logo from "../components/Logo";
import { ErrorNote } from "../components/State";

export default function Auth({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const { accessToken, setSession } = useAuthStore();
  const from = (useLocation().state as { from?: string } | null)?.from || "/app";
  const { data: config } = useAsync(fetchConfig, []);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (accessToken) return <Navigate to={from} replace />;

  async function run(action: () => Promise<Session>) {
    setError("");
    setBusy(true);
    try {
      setSession(await action());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void run(() => (signup ? register(form) : login(form)));
  }

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
    className: "field",
  });

  return (
    <div className="flex min-h-screen flex-col px-5 py-5 sm:px-8">
      <header><Logo /></header>
      <div className="flex flex-1 flex-col items-center justify-center py-8">
      <div key={mode} className="rise w-full max-w-sm">
        <h1 className="title text-center">{signup ? "hello there" : "welcome back"}</h1>
        <p className="mt-2 text-center text-muted">{signup ? "Create your account" : "Sign in to your account"}</p>
        {config?.googleClientId && (
          <div className="mt-5">
            <GoogleButton clientId={config.googleClientId} onCredential={(c) => void run(() => googleLogin(c))} />
            <p className="mt-4 text-center text-sm text-muted">or use your email</p>
          </div>
        )}
        <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
          {signup && (
            <label className="text-sm text-muted">Name
              <input {...field("name")} autoComplete="name" />
            </label>
          )}
          <label className="text-sm text-muted">Email
            <input {...field("email")} type="email" required autoComplete="email" />
          </label>
          <label className="text-sm text-muted">Password
            <input {...field("password")} type="password" required minLength={signup ? 8 : 1}
              autoComplete={signup ? "new-password" : "current-password"} />
            {signup && <span className="text-sm font-normal text-muted">At least 8 characters</span>}
          </label>
          <ErrorNote message={error} />
          <button className="btn-primary mt-1" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
          </button>
        </form>
      </div>
      <p className="mt-5 text-muted">
        {signup ? "Already have an account? " : "New here? "}
        <Link className="link" to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link>
      </p>
      </div>
    </div>
  );
}
