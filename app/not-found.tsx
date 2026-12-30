import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

const btn: React.CSSProperties = {
  display: "inline-block", padding: "13px 24px", borderRadius: 10,
  color: "#FFF", fontSize: 16, fontWeight: 700, textDecoration: "none",
};

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", background: "#0B1B33", color: "#FFF", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
      <p style={{ fontSize: 56, fontWeight: 800, color: "#E3B341", marginBottom: 8 }}>404</p>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>No encontramos esta página</h1>
      <p style={{ fontSize: 16, color: "rgba(255,255,255,0.82)", lineHeight: 1.7, maxWidth: 420, marginBottom: 28 }}>
        Puede que el enlace haya cambiado o que la dirección tenga un error.
      </p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/" style={{ ...btn, background: "linear-gradient(135deg,#3B7BF6,#2557C7)" }}>Volver al inicio</Link>
        <Link href="/modulos" style={{ ...btn, border: "1px solid rgba(59,123,246,0.5)" }}>Ver los módulos</Link>
      </div>
      <p lang="en" style={{ fontSize: 15, color: "rgba(255,255,255,0.82)", marginTop: 32 }}>
        Page not found. <Link href="/en" style={{ color: "#9CC0FF" }}>Go to the English home page</Link>
      </p>
    </main>
  );
}
