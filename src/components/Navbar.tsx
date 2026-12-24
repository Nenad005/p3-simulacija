"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function Navbar() {
  const { user, loading, error: authError, logout } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Odjava nije uspela");
    } finally {
      setBusy(false);
    }
  };

  return (
    <header className="site-header">
      <nav className="nav">
        <Link href="/" className="brand">P3 / kartice</Link>
        {loading ? <span>Provera prijave...</span> : user ? (
          <div className="row">
            <span>{user.name}</span>
            <button type="button" disabled={busy} onClick={() => void handleLogout()}>
              Odjavi se
            </button>
          </div>
        ) : <Link href="/login">Prijavi se</Link>}
      </nav>
      {(error || authError) && <p className="error nav-error" role="alert">{error || authError}</p>}
    </header>
  );
}
