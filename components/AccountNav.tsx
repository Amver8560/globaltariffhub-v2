"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Botones de cuenta de la portada: si ya hay sesión, llevan al panel. */
export default function AccountNav({ login, cta, panel, loginHref, registerHref }: {
  login: string; cta: string; panel: string; loginHref: string; registerHref: string;
}) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let alive = true;
    // Sólo decide qué botón mostrar; el acceso real lo valida el middleware.
    Promise.resolve()
      .then(() => createClient().auth.getSession())
      .then(({ data }) => { if (alive) setSignedIn(!!data.session); })
      .catch(() => { /* sin sesión legible: quedan los botones públicos */ });
    return () => { alive = false; };
  }, []);

  if (signedIn) return <Link href="/dashboard" className="gth-btn gth-btn-gold">{panel}</Link>;
  return (
    <>
      <Link href={loginHref} className="gth-link-muted">{login}</Link>
      <Link href={registerHref} className="gth-btn gth-btn-gold">{cta}</Link>
    </>
  );
}
