import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", background: "#0B1B33", color: "#FFF", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24 }}>
      <p style={{ fontSize: 64, fontWeight: 800, color: "#E3B341", lineHeight: 1 }}>404</p>
      <h1 style={{ fontSize: 26, fontWeight: 800, margin: "16px 0 10px" }}>No encontramos esta página</h1>
      <p style={{ fontSize: 15, color: "#A3B2CC", lineHeight: 1.7, maxWidth: 460 }}>
        Puede que el enlace haya cambiado o que la dirección tenga un error.
      </p>
      <p lang="en" style={{ fontSize: 13, color: "#A3B2CC", marginTop: 6 }}>We couldn&apos;t find this page.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 28 }}>
        <Link href="/" style={{ padding: "12px 24px", borderRadius: 8, background: "#2557C7", color: "#FFF", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>Ir al inicio</Link>
        <Link href="/modulos" style={{ padding: "12px 24px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", color: "#FFF", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>Ver los módulos</Link>
      </div>
    </main>
  );
}
