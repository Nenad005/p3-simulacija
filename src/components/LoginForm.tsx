"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function LoginForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("student@example.com");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Prijava nije uspela");
      await refresh();
      router.push("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Prijava nije uspela");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="panel stack login-form">
      <h1>Prijava</h1>
      <p className="muted">Seed nalog: student@example.com / test1234</p>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="username" value={email}
        required onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="password">Lozinka</label>
      <input id="password" type="password" autoComplete="current-password"
        value={password} required onChange={(e) => setPassword(e.target.value)} />
      {error && <p role="alert" className="error">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? "Prijava..." : "Prijavi se"}</button>
    </form>
  );
}
