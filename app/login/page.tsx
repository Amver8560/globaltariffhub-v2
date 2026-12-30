"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PasswordInput from "@/components/PasswordInput";
import { Suspense } from "react";
import { useLang } from "@/lib/useLang";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, tr, withLang, home } = useLang();
  const next = searchParams.get("next") || "/dashboard";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    urlError === "expired"
      ? tr("Ese enlace venció o ya se usó. Pedí uno nuevo desde «¿Olvidaste tu contraseña?».", "That link has expired or was already used. Request a new one from “Forgot your password?”.")
      : urlError === "auth"
      ? tr("No pudimos validar el enlace. Volvé a intentar o pedí uno nuevo.", "We couldn't validate the link. Try again or request a new one.")
      : ""
  );
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resendMsg, setResendMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResendMsg("");
    setNeedsConfirm(false);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      const m = error.message.toLowerCase();
      if (m.includes("invalid login credentials")) {
        setError(tr("Email o contraseña incorrectos.", "Incorrect email or password."));
      } else if (m.includes("email not confirmed") || m.includes("not confirmed")) {
        setError(tr("Tu email todavía no está confirmado. Revisá tu correo (y la carpeta de spam).", "Your email isn't confirmed yet. Check your inbox (and spam folder)."));
        setNeedsConfirm(true);
      } else if (m.includes("rate limit") || m.includes("too many")) {
        setError(tr("Demasiados intentos. Esperá un minuto y probá de nuevo.", "Too many attempts. Wait a minute and try again."));
      } else {
        setError(tr("No pudimos iniciar sesión. Intentá de nuevo en un momento.", "We couldn't sign you in. Try again in a moment."));
      }
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  };

  const handleResend = async () => {
    setResendMsg("");
    if (!email) { setResendMsg(tr("Ingresá tu email arriba primero.", "Enter your email above first.")); return; }
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setResendMsg(error
      ? tr("No se pudo reenviar ahora. Esperá unos minutos e intentá otra vez.", "We couldn't resend it now. Wait a few minutes and try again.")
      : tr("Listo. Te reenviamos el email de confirmación.", "Done. We resent the confirmation email."));
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 10,
    border: "1px solid rgba(59,123,246,0.3)", background: "#13294B",
    color: "#FFF", fontSize: 16, boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0B1B33", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>

      {/* Logo */}
      <Link href={home} style={{ textDecoration: "none", color: "#FFF", marginBottom: 40, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#3B7BF6,#13294B)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, color: "#E3B341", border: "1px solid #E3B341" }}>GTH</div>
        <span style={{ fontWeight: 700, fontSize: 17 }}>Global Tariff Hub</span>
      </Link>

      <div style={{ width: "100%", maxWidth: 400, background: "#13294B", borderRadius: 16, padding: 36, border: "1px solid rgba(59,123,246,0.2)" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6, textAlign: "center" }}>{tr("Iniciar sesión", "Sign in")}</h1>
        <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)", textAlign: "center", marginBottom: 28 }}>{tr("Accedé a tus módulos de análisis", "Access your analysis modules")}</p>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 6 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={tr("tu@email.com", "you@email.com")}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 6 }}>{tr("Contraseña", "Password")}</label>
            <PasswordInput
              uiLang={lang}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={inputStyle}
            />
          </div>

          {error && (
            <p style={{ fontSize: 15, color: "#ef4444", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "10px 14px" }}>{error}</p>
          )}

          {needsConfirm && (
            <button type="button" onClick={handleResend} style={{ fontSize: 14, color: "#9CC0FF", background: "none", border: "1px solid rgba(59,123,246,0.3)", borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>
              {tr("Reenviar email de confirmación", "Resend confirmation email")}
            </button>
          )}
          {resendMsg && (
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{resendMsg}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ width: "100%", padding: "14px", borderRadius: 10, border: "none", background: loading ? "rgba(59,123,246,0.4)" : "linear-gradient(135deg,#3B7BF6,#2557C7)", color: "#FFF", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", marginTop: 4 }}
          >
            {loading ? tr("Ingresando...", "Signing in...") : tr("Ingresar", "Sign in")}
          </button>
        </form>

        <div style={{ marginTop: 16, textAlign: "center" }}>
          <Link href={withLang("/recuperar")} style={{ fontSize: 15, color: "rgba(255,255,255,0.74)", textDecoration: "none" }}>
            {tr("¿Olvidaste tu contraseña?", "Forgot your password?")}
          </Link>
        </div>

        <div style={{ marginTop: 16, textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 16 }}>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)" }}>
            {tr("¿No tenés cuenta?", "Don't have an account?")}{" "}
            <Link href={withLang("/register")} style={{ color: "#E3B341", fontWeight: 700, textDecoration: "none" }}>
              {tr("Registrate gratis", "Sign up free")}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0B1B33" }} />}>
      <LoginInner />
    </Suspense>
  );
}
