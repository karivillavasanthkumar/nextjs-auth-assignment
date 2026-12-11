"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function MfaForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [seconds, setSeconds] = useState(30);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value > 0 ? value - 1 : 0), 1000);
    return () => window.clearInterval(timer);
  }, []);

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/mfa/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await response.json();
      if (!response.ok) {
        setAttemptsLeft(data.attemptsLeft ?? 0);
        setError(data.error ?? "Verification failed.");
        if (data.locked) router.replace("/login");
        return;
      }
      const destination = sessionStorage.getItem("auth_return_to") || "/my-trips";
      sessionStorage.removeItem("auth_return_to");
      router.replace(destination);
      router.refresh();
    } catch { setError("Network error. Please try again."); }
    finally { setBusy(false); }
  }

  async function resend() {
    if (seconds > 0 || busy) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/mfa/resend", { method: "POST" });
      const data = await response.json();
      if (!response.ok) { setError(data.error ?? "Could not resend the code."); return; }
      setSeconds(30); setAttemptsLeft(3); setCode("");
    } finally { setBusy(false); }
  }

  return <form onSubmit={verify}>
    <div className="field"><label htmlFor="code">6-digit verification code</label><input id="code" className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="------" /></div>
    {error && <p className="error" role="alert">{error}</p>}
    <p>{attemptsLeft} of 3 attempts remaining.</p>
    <button className="btn full" type="submit" disabled={busy || code.length !== 6 || attemptsLeft <= 0}>{busy ? "Checking…" : "Verify and sign in"}</button>
    <p style={{ textAlign: "center" }}>{seconds > 0 ? `Resend available in ${seconds}s` : <button type="button" className="btn secondary" onClick={resend} disabled={busy}>Resend code</button>}</p>
  </form>;
}
