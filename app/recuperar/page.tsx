"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { useLang } from "@/lib/useLang";

function RecuperarInner() {
  const { tr, withLang, home } = useLang();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Cliente de flujo IMPLÍCITO sólo para este pedido: el enlace del email
    // vuelve con la sesión en el fragmento (#access_token…) o con
    // ?token_hash=… — ambos funcionan al abrirlos en otro navegador/dispositivo
    // (no dependen de la cookie code-verifier de PKCE).
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { flowType: "implicit" } }
    );

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/actualizar-clave`,
    });

    setLoading(false);

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("rate limit") || msg.includes("too many")) {
        setError(tr("Enviamos demasiados correos en poco tiempo. Esperá unos minutos y volvé a intentar.", "We sent too many emails in a short time. Wait a few minutes and try again."));
      } else {
        setError(tr("No pudimos procesar el pedido. Intentá de nuevo en un momento.", "We couldn't process your request. Try again in a moment."));
      }
      return;
    }
    setSent(true);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 10,
    border: "1px solid rgba(59,123,246,0.3)", background: "#13294B",
    color: "#FFF", fontSize: 16, boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0B1B33", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Link href={home} style={{ textDecoration: "none", color: "#FFF", marginBottom: 40, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#3B7BF6,#13294B)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, color: "#E3B341", border: "1px solid #E3B341" }}>GTH</div>
        <span style={{ fontWeight: 700, fontSize: 17 }}>Global Tariff Hub</span>
      </Link>

      <div style={{ width: "100%", maxWidth: 400, background: "#13294B", borderRadius: 16, padding: 36, border: "1px solid rgba(59,123,246,0.2)" }}>
        {sent ? (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: 44, marginBottom: 14 }}>📩</p>
            <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 10 }}>{tr("Revisá tu correo", "Check your email")}</h1>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.82)", lineHeight: 1.7, marginBottom: 24 }}>
              {tr("Si existe una cuenta con", "If there is an account for")}{" "}<strong style={{ color: "#E3B341" }}>{email}</strong>{tr(", te enviamos un enlace para crear una nueva contraseña. El enlace vence en 1 hora y se usa una sola vez.", ", we sent a link to create a new password. The link expires in 1 hour and can be used only once.")}
            </p>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 20 }}>
              {tr("Abrilo apenas te llegue. ¿No aparece? Revisá spam o escribinos a globaltariffhub@gmail.com y te ayudamos a recuperar el acceso.", "Open it as soon as it arrives. Can't find it? Check your spam folder or write to globaltariffhub@gmail.com and we'll help you regain access.")}
            </p>
            <Link href={withLang("/login")} style={{ display: "block", padding: "13px", borderRadius: 10, background: "linear-gradient(135deg,#3B7BF6,#2557C7)", color: "#FFF", fontSize: 16, fontWeight: 700, textDecoration: "none" }}>
              {tr("Volver al login", "Back to sign in")}
            </Link>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6, textAlign: "center" }}>{tr("Recuperar contraseña", "Reset password")}</h1>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)", textAlign: "center", marginBottom: 28 }}>
              {tr("Ingresá tu email y te mandamos un enlace para crear una nueva.", "Enter your email and we'll send you a link to create a new one.")}
            </p>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", display: "block", marginBottom: 6 }}>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tr("tu@email.com", "you@email.com")} required autoFocus style={inputStyle} />
              </div>

              {error && (
                <p style={{ fontSize: 15, color: "#ef4444", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "10px 14px" }}>{error}</p>
              )}

              <button type="submit" disabled={loading} style={{ width: "100%", padding: "14px", borderRadius: 10, border: "none", background: loading ? "rgba(59,123,246,0.4)" : "linear-gradient(135deg,#3B7BF6,#2557C7)", color: "#FFF", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", marginTop: 4 }}>
                {loading ? tr("Enviando...", "Sending...") : tr("Enviar enlace", "Send link")}
              </button>
            </form>

            <div style={{ marginTop: 22, textAlign: "center" }}>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)" }}>
                <Link href={withLang("/login")} style={{ color: "#E3B341", fontWeight: 700, textDecoration: "none" }}>{tr("← Volver al login", "← Back to sign in")}</Link>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function RecuperarPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0B1B33" }} />}>
      <RecuperarInner />
    </Suspense>
  );
}
