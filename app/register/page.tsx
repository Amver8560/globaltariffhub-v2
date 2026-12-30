"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PasswordInput from "@/components/PasswordInput";
import { MARKETING_CONSENT_TEXT, MARKETING_CONSENT_TEXT_EN } from "@/lib/legalVersions";
import { useLang } from "@/lib/useLang";


function RegisterInner() {
  const router = useRouter();
  const { lang, tr, withLang, home } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptLegal, setAcceptLegal] = useState(false);
  const [acceptMarketing, setAcceptMarketing] = useState(false); // opcional, nunca obligatorio

  const allAccepted = acceptTerms && acceptPrivacy && acceptLegal;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(tr("La contraseña debe tener al menos 8 caracteres.", "Your password must have at least 8 characters."));
      return;
    }

    setLoading(true);

    // Atribución de campaña (LinkedIn, etc.) — desde los UTM de la URL
    const sp = new URLSearchParams(window.location.search);
    const utm_source = sp.get("utm_source") || "";
    const utm_medium = sp.get("utm_medium") || "";
    const utm_campaign = sp.get("utm_campaign") || "";
    const signup_source =
      utm_source ||
      (document.referrer && !document.referrer.includes(window.location.host)
        ? new URL(document.referrer).hostname
        : "direct");

    // El alta + el registro de consentimiento se hacen server-side en /api/register.
    let json: { ok?: boolean; session?: boolean; error?: string } | null = null;
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name,
          consents: { terms: acceptTerms, privacy: acceptPrivacy, legal: acceptLegal },
          marketing: acceptMarketing,
          lang,
          signup_source,
          utm_source,
          utm_medium,
          utm_campaign,
        }),
      });
      json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(json?.error || tr("No pudimos crear la cuenta. Intentá de nuevo en un momento.", "We couldn't create your account. Try again in a moment."));
        setLoading(false);
        return;
      }
    } catch {
      setError(tr("No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.", "We couldn't reach the server. Check your connection and try again."));
      setLoading(false);
      return;
    }

    // Si Supabase no exige confirmar el email, ya viene con sesión → adentro directo.
    if (json.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  const handleResend = async () => {
    setResendMsg("");
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setResendMsg(error
      ? tr("No se pudo reenviar ahora. Esperá unos minutos e intentá otra vez.", "We couldn't resend it now. Wait a few minutes and try again.")
      : tr("Te reenviamos el email de confirmación.", "We resent the confirmation email."));
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 10,
    border: "1px solid rgba(59,123,246,0.3)", background: "#13294B",
    color: "#FFF", fontSize: 16, boxSizing: "border-box",
  };

  if (success) {
    return (
      <div style={{ minHeight: "100vh", background: "#0B1B33", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 420, background: "#13294B", borderRadius: 16, padding: 40, border: "1px solid rgba(47,179,128,0.3)", textAlign: "center" }}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>✅</p>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>{tr("¡Cuenta creada!", "Account created!")}</h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.82)", lineHeight: 1.6, marginBottom: 20 }}>
            {tr("Te enviamos un email de confirmación a", "We sent a confirmation email to")}{" "}<strong style={{ color: "#E3B341" }}>{email}</strong>.<br />
            {tr("Confirmá tu cuenta para acceder a tus 3 consultas gratis.", "Confirm your account to use your 3 free queries.")}
          </p>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 16 }}>
            {tr("Si no llega en unos minutos, revisá la carpeta de spam.", "If it doesn't arrive in a few minutes, check your spam folder.")}
          </p>
          <button type="button" onClick={handleResend} style={{ fontSize: 14, color: "#9CC0FF", background: "none", border: "1px solid rgba(59,123,246,0.3)", borderRadius: 8, padding: "8px 14px", cursor: "pointer", marginBottom: 8 }}>
            {tr("Reenviar email de confirmación", "Resend confirmation email")}
          </button>
          {resendMsg && <p style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", marginBottom: 12 }}>{resendMsg}</p>}
          <Link href={withLang("/login")} style={{ display: "block", padding: "14px", borderRadius: 10, background: "linear-gradient(135deg,#3B7BF6,#2557C7)", color: "#FFF", fontSize: 16, fontWeight: 700, textDecoration: "none", marginTop: 12 }}>
            {tr("Ir al login", "Go to sign in")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0B1B33", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>

      {/* Logo */}
      <Link href={home} style={{ textDecoration: "none", color: "#FFF", marginBottom: 32, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#3B7BF6,#13294B)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, color: "#E3B341", border: "1px solid #E3B341" }}>GTH</div>
        <span style={{ fontWeight: 700, fontSize: 17 }}>Global Tariff Hub</span>
      </Link>

      <div style={{ width: "100%", maxWidth: 400, background: "#13294B", borderRadius: 16, padding: 36, border: "1px solid rgba(59,123,246,0.2)" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6, textAlign: "center" }}>{tr("Crear cuenta gratis", "Create a free account")}</h1>
        <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)", textAlign: "center", marginBottom: 8 }}>{tr("3 consultas gratis · Sin tarjeta de crédito", "3 free queries · No credit card")}</p>

        {/* Badges */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
          {[tr("📦 Módulo Viabilidad", "📦 Viability module"), tr("🌐 Español / inglés", "🌐 Spanish / English"), tr("📄 Exportar PDF", "📄 PDF export")].map((b) => (
            <span key={b} style={{ fontSize: 13, background: "rgba(59,123,246,0.12)", border: "1px solid rgba(59,123,246,0.25)", borderRadius: 20, padding: "3px 10px", color: "rgba(255,255,255,0.82)" }}>{b}</span>
          ))}
        </div>

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 6 }}>{tr("Nombre completo", "Full name")}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ana García"
              required
              style={inputStyle}
            />
          </div>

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
            <label style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 6 }}>{tr("Contraseña", "Password")} <span style={{ color: "rgba(255,255,255,0.68)" }}>{tr("(mín. 8 caracteres)", "(min. 8 characters)")}</span></label>
            <PasswordInput
              uiLang={lang}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
              style={inputStyle}
            />
          </div>

          {error && (
            <div style={{ fontSize: 15, color: "#ef4444", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "10px 14px" }}>
              <p style={{ margin: 0 }}>{error}</p>
              {(error.includes("Ya existe") || error.includes("already exists")) && (
                <p style={{ margin: "8px 0 0", display: "flex", gap: 14 }}>
                  <Link href={withLang("/login")} style={{ color: "#9CC0FF", fontWeight: 700 }}>{tr("Iniciar sesión", "Sign in")}</Link>
                  <Link href={withLang("/recuperar")} style={{ color: "#9CC0FF", fontWeight: 700 }}>{tr("Recuperar contraseña", "Reset password")}</Link>
                </p>
              )}
            </div>
          )}

          {/* Checkboxes legales obligatorios */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "16px", background: "rgba(59,123,246,0.06)", border: "1px solid rgba(59,123,246,0.2)", borderRadius: 10 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.74)", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 }}>{tr("Aceptación obligatoria", "Required")}</p>

            {[
              {
                checked: acceptTerms,
                setter: setAcceptTerms,
                label: <>{tr("Leí y acepto los", "I have read and accept the")}{" "}<Link href={tr("/terminos", "/terms")} target="_blank" style={{ color: "#E3B341", fontWeight: 600 }}>{tr("Términos de Uso", "Terms of Use")}</Link></>
              },
              {
                checked: acceptPrivacy,
                setter: setAcceptPrivacy,
                label: <>{tr("Leí y acepto la", "I have read and accept the")}{" "}<Link href={tr("/privacidad", "/privacy")} target="_blank" style={{ color: "#E3B341", fontWeight: 600 }}>{tr("Política de Privacidad", "Privacy Policy")}</Link></>
              },
              {
                checked: acceptLegal,
                setter: setAcceptLegal,
                label: <>{tr("Leí y acepto el", "I have read and accept the")}{" "}<Link href={tr("/legales", "/legal")} target="_blank" style={{ color: "#E3B341", fontWeight: 600 }}>{tr("Aviso Legal", "Legal Notice")}</Link>{" "}{tr("— entiendo que GTH no reemplaza la consulta con un despachante de aduana habilitado", "— I understand that GTH does not replace consulting a licensed customs broker")}</>
              },
            ].map(({ checked, setter, label }, i) => (
              <label key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setter(e.target.checked)}
                  style={{ marginTop: 2, width: 16, height: 16, accentColor: "#3B7BF6", flexShrink: 0, cursor: "pointer" }}
                />
                <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", lineHeight: 1.5 }}>{label}</span>
              </label>
            ))}
          </div>

          {/* Consentimiento de comunicaciones — OPCIONAL, desmarcado por defecto */}
          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", padding: "0 4px" }}>
            <input
              type="checkbox"
              checked={acceptMarketing}
              onChange={(e) => setAcceptMarketing(e.target.checked)}
              style={{ marginTop: 2, width: 16, height: 16, accentColor: "#3B7BF6", flexShrink: 0, cursor: "pointer" }}
            />
            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", lineHeight: 1.5 }}>
              {tr(MARKETING_CONSENT_TEXT, MARKETING_CONSENT_TEXT_EN)}
            </span>
          </label>

          <button
            type="submit"
            disabled={loading || !allAccepted}
            style={{ width: "100%", padding: "14px", borderRadius: 10, border: "none", background: (loading || !allAccepted) ? "rgba(59,123,246,0.25)" : "linear-gradient(135deg,#3B7BF6,#2557C7)", color: (loading || !allAccepted) ? "rgba(255,255,255,0.4)" : "#FFF", fontSize: 16, fontWeight: 700, cursor: (loading || !allAccepted) ? "not-allowed" : "pointer", marginTop: 4, transition: "all 0.2s" }}
          >
            {loading ? tr("Creando cuenta...", "Creating account...") : !allAccepted ? tr("Aceptá los términos para continuar", "Accept the terms to continue") : tr("Crear cuenta gratis →", "Create free account →")}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center" }}>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)" }}>
            {tr("¿Ya tenés cuenta?", "Already have an account?")}{" "}
            <Link href={withLang("/login")} style={{ color: "#E3B341", fontWeight: 700, textDecoration: "none" }}>
              {tr("Iniciar sesión", "Sign in")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0B1B33" }} />}>
      <RegisterInner />
    </Suspense>
  );
}
