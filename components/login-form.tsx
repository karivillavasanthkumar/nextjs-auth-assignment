"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must contain at least 8 characters."),
});
type LoginValues = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({ resolver: zodResolver(schema) });

  async function submit(values: LoginValues) {
    setBusy(true); setServerError("");
    try {
      const response = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = await response.json();
      if (!response.ok) { setServerError(data.error ?? "Unable to sign in."); return; }
      const requested = searchParams.get("returnTo") || "/my-trips";
      const safeReturn = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/my-trips";
      sessionStorage.setItem("auth_return_to", safeReturn);
      router.push("/mfa");
    } catch { setServerError("Network error. Please try again."); }
    finally { setBusy(false); }
  }

  return <form onSubmit={handleSubmit(submit)} noValidate>
    <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="username" placeholder="you@example.com" {...register("email")} />{errors.email && <span className="error">{errors.email.message}</span>}</div>
    <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" {...register("password")} />{errors.password && <span className="error">{errors.password.message}</span>}</div>
    {serverError && <p className="error" role="alert">{serverError}</p>}
    <button className="btn full" type="submit" disabled={busy}>{busy ? "Verifying…" : "Continue securely"}</button>
  </form>;
}
