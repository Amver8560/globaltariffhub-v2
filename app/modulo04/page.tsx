"use client";

import { useState, useRef, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useModuleLang, type Lang } from "@/lib/moduleLang";
import { countryLabel } from "@/lib/countryNames";
import LegalDisclaimer from "@/components/LegalDisclaimer";
import { exportViabilityPDF } from "@/lib/exportPDF";
import { buildOpQuery, readOpContext } from "@/lib/opContext";
import { fetchWithDeadline, describeAIError, type AIErrorView } from "@/lib/aiClient";
import ApiErrorBox from "@/components/ApiErrorBox";
import TariffValue from "@/components/TariffValue";
import { SUPPORTED_INCOTERMS, INCOTERM_META, ASK_FOR_BASE, ALREADY_IN_PRICE, alreadyInPriceLabels, type Incoterm } from "@/lib/incoterms";
import { useFxCurrency, FX_CURRENCIES } from "@/lib/useFxCurrency";

const ALL_COUNTRIES = [
  "China", "Estados Unidos", "Alemania", "Italia", "España", "Francia",
  "Japón", "Corea del Sur", "India", "Turquía", "Brasil", "México",
  "Argentina", "Chile", "Colombia", "Perú", "Uruguay", "Paraguay",
  "Reino Unido", "Canadá", "Australia", "Taiwán", "Vietnam", "Bangladesh",
];

const OTHER_COST_KEYS = ["import_clearance", "dest_port", "dest_inland"] as const;
type OtherCostKey = (typeof OTHER_COST_KEYS)[number];

// El selector "País de importación" usa la MISMA lista estática que el de país
// proveedor (ALL_COUNTRIES), para representar cualquier destino transmitido por
// M01/M03 desde el primer render (continuidad). Los extras van al final.
const DEST_EXTRA = ["Ecuador", "Venezuela", "Bolivia", "Costa Rica", "Guatemala", "Panamá", "Otros"];

// El contexto entre módulos (opContext.fob_value) viaja como valor TOTAL de la
// operación (así lo usan M02 y M03). M04 trabaja con precio por unidad, así que
// convierte al leer y al escribir. Sin cantidad válida, el valor pasa tal cual.
const roundTo = (n: number, d: number) => String(Math.round(n * 10 ** d) / 10 ** d);
function totalToUnit(total: string, qty?: string): string {
  const t = parseFloat(total), q = parseFloat(qty ?? "");
  return Number.isFinite(t) && Number.isFinite(q) && q > 0 ? roundTo(t / q, 6) : total;
}
function unitToTotal(unit: string, qty: string): string {
  const u = parseFloat(unit), q = parseFloat(qty);
  return Number.isFinite(u) && Number.isFinite(q) && q > 0 ? roundTo(u * q, 2) : unit;
}

const t = {
  es: {
    title: "Viabilidad de Importación",
    subtitle: "¿Cómo se ven los números de la operación? Partimos del precio comercial cotizado y el Incoterm para estimar la operación dentro del alcance de GTH.",
    step1: "1. Producto",
    step2: "2. Datos comerciales",
    upload_photo: "Subir foto del producto",
    or_describe: "O describir el producto",
    describe_placeholder: "Ej: manta para colorear de tela fleece con marcadores...",
    hs_known: "¿Ya conocés el código arancelario?",
    supplier_country: "País proveedor",
    destination: "País de importación",
    incoterm_title: "Incoterm del precio cotizado",
    incoterm_pick: "Elegí el Incoterm correspondiente al precio informado.",
    seller_covers: "El vendedor cubre",
    buyer_covers: "El comprador cubre",
    unit_price: "Precio comercial cotizado por unidad",
    quantity: "Cantidad de unidades",
    currency: "Moneda",
    section_components: "Componentes a agregar según el Incoterm",
    pre_shipment: "Costos de pre-embarque",
    pre_shipment_help: "Costos hasta dejar la mercadería lista para el transporte internacional.",
    intl_freight: "Flete internacional total",
    insurance: "Seguro internacional",
    insurance_kind_amount: "Monto",
    insurance_kind_percent: "%",
    already_in_price: "Ya incluido en el precio según el Incoterm — no se vuelve a sumar",
    nothing_to_add: "Con este Incoterm no hay componentes que agregar a la base.",
    section_other: "Otros costos de la operación (opcional)",
    other_help: "Se muestran aparte. No entran a la base ni al arancel. Sólo se suman los que informes.",
    oc_import_clearance: "Despacho de importación",
    oc_dest_port: "Gastos portuarios en destino",
    oc_dest_inland: "Transporte interno en destino",
    analyze: "Analizar viabilidad",
    analyzing: "Analizando...",
    product_identified: "Producto identificado",
    tariff_rate: "Tasa arancelaria",
    requires_permits: "Requiere permisos",
    base_known: "Base estimada para el arancel",
    base_note: "La base definitiva aplicable puede variar según la normativa de la jurisdicción importadora y debe validarse cuando corresponda.",
    not_informed: "No informado",
    tariff_amount: "Arancel",
    op_estimate: "Estimación de la operación dentro del alcance de GTH",
    provisional: "provisional",
    unit_cost: "Costo por unidad",
    other_declared: "Otros costos de la operación que informaste",
    total_with_other: "Total incluyendo lo que informaste",
    total_with_other_sub: "estimación GTH + otros costos informados — se muestran por separado",
    export_pdf: "Exportar informe PDF",
    back: "← Volver",
    error_dest: "Seleccioná el país de importación.",
    error_fob: "Ingresá el precio comercial cotizado por unidad.",
    error_product: "Subí una foto o describí el producto.",
    error_incoterm: "Elegí el Incoterm correspondiente al precio informado.",
    no_permits: "Sin restricciones especiales identificadas",
    permits_unchecked: "No pudimos evaluar permisos ni restricciones para este producto. Verificalo con un despachante de aduana.",
    restrictions: "Restricciones",
    pref_rate: "Tasa preferencial",
    with_cert: "Con certificado de origen",
    saving: "Ahorro estimado con certificado",
    section_sale: "3. Venta (opcional)",
    sale_help: "Completá uno o los dos para ver márgenes y precio sugerido.",
    sale_price: "Precio de venta previsto por unidad",
    target_margin: "Margen objetivo (%)",
    margins_title: "Márgenes antes de impuestos",
    margin_unit: "Margen por unidad",
    margin_pct: "Margen sobre el precio de venta",
    margin_total: "Margen total de la operación",
    suggested_price: "Precio de venta sugerido por unidad",
    suggested_for: "para un margen del",
    margins_warn: "Este margen es más alto que el real: no descuenta IVA, percepciones ni otros impuestos internos, ni los gastos de venta.",
    margins_warn_missing: "Tampoco incluye",
    margins_note: "Referencial: se calcula sobre el costo por unidad estimado por GTH. No incluye impuestos internos, costos de comercialización ni componentes no informados.",
    to_m2: "📄 M02 — ¿Podés pagar menos aranceles? →",
  },
  en: {
    title: "Import Viability",
    subtitle: "How do the operation's numbers look? We start from the quoted commercial price and the Incoterm to estimate the operation within GTH's scope.",
    step1: "1. Product",
    step2: "2. Commercial data",
    upload_photo: "Upload product photo",
    or_describe: "Or describe the product",
    describe_placeholder: "E.g.: fleece coloring blanket with fabric markers...",
    hs_known: "Do you already know the tariff code?",
    supplier_country: "Supplier country",
    destination: "Import country",
    incoterm_title: "Incoterm of the quoted price",
    incoterm_pick: "Choose the Incoterm that corresponds to the quoted price.",
    seller_covers: "Seller covers",
    buyer_covers: "Buyer covers",
    unit_price: "Quoted commercial price per unit",
    quantity: "Number of units",
    currency: "Currency",
    section_components: "Components to add for this Incoterm",
    pre_shipment: "Pre-shipment costs",
    pre_shipment_help: "Costs to get the goods ready for international transport.",
    intl_freight: "Total international freight",
    insurance: "International insurance",
    insurance_kind_amount: "Amount",
    insurance_kind_percent: "%",
    already_in_price: "Already in the price for this Incoterm — not added again",
    nothing_to_add: "With this Incoterm there are no components to add to the base.",
    section_other: "Other operation costs (optional)",
    other_help: "Shown separately. They don't enter the base or the duty. Only the ones you inform are added.",
    oc_import_clearance: "Import customs clearance",
    oc_dest_port: "Destination port charges",
    oc_dest_inland: "Inland transport at destination",
    analyze: "Analyze viability",
    analyzing: "Analyzing...",
    product_identified: "Product identified",
    tariff_rate: "Tariff rate",
    requires_permits: "Requires permits",
    base_known: "Estimated duty base",
    base_note: "The final applicable base may vary under the importing jurisdiction's rules and must be validated where applicable.",
    not_informed: "Not informed",
    tariff_amount: "Tariff",
    op_estimate: "Operation estimate within GTH's scope",
    provisional: "provisional",
    unit_cost: "Cost per unit",
    other_declared: "Other operation costs you informed",
    total_with_other: "Total including what you informed",
    total_with_other_sub: "GTH estimate + other informed costs — shown separately",
    export_pdf: "Export PDF report",
    back: "← Back",
    error_dest: "Select the import country.",
    error_fob: "Enter the quoted commercial price per unit.",
    error_product: "Upload a photo or describe the product.",
    error_incoterm: "Choose the Incoterm that corresponds to the quoted price.",
    no_permits: "No special restrictions identified",
    permits_unchecked: "We couldn't assess permits or restrictions for this product. Check with a customs broker.",
    restrictions: "Restrictions",
    pref_rate: "Preferential rate",
    with_cert: "With certificate of origin",
    saving: "Estimated saving with certificate",
    section_sale: "3. Sale (optional)",
    sale_help: "Fill in one or both to see margins and a suggested price.",
    sale_price: "Planned sale price per unit",
    target_margin: "Target margin (%)",
    margins_title: "Margins before taxes",
    margin_unit: "Margin per unit",
    margin_pct: "Margin on sale price",
    margin_total: "Total operation margin",
    suggested_price: "Suggested sale price per unit",
    suggested_for: "for a margin of",
    margins_warn: "This margin is higher than the real one: it does not deduct VAT, withholdings or other internal taxes, or selling costs.",
    margins_warn_missing: "It also leaves out",
    margins_note: "Referential: based on the per-unit cost estimated by GTH. Does not include internal taxes, selling costs or components not informed.",
    to_m2: "📄 M02 — Can you pay lower tariffs? →",
  },
};


function ModuloInner({ defaultLang = "es" }: { defaultLang?: Lang }) {
  const searchParams = useSearchParams();
  const [lang, setLang] = useModuleLang(defaultLang);
  const c = t[lang];
  const fx = useFxCurrency("USD");

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [tariffSystem, setTariffSystem] = useState("NCM");
  const [hsCode, setHsCode] = useState("");
  const [supplierCountry, setSupplierCountry] = useState("China");
  const [destination, setDestination] = useState("");
  const [incoterm, setIncoterm] = useState<string>("");
  const [unitPrice, setUnitPrice] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [preShipment, setPreShipment] = useState("");
  const [intlFreight, setIntlFreight] = useState("");
  const [insuranceKind, setInsuranceKind] = useState<"amount" | "percent">("amount");
  const [insuranceValue, setInsuranceValue] = useState("");
  const [otherCosts, setOtherCosts] = useState<Record<OtherCostKey, string>>({
    import_clearance: "", dest_port: "", dest_inland: "",
  });

  const [salePrice, setSalePrice] = useState("");
  const [targetMargin, setTargetMargin] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState<AIErrorView | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fmt = fx.fmt;
  const cur = fx.displayCurrency;
  // Todos los montos se cargan en la moneda de la operación: se indica en cada campo.
  const inCur = (label: string) => (fx.currency ? `${label} (${fx.currency})` : label);

  // ── Prefill desde el contexto acumulativo de la operación ──
  useEffect(() => {
    const ctx = readOpContext(searchParams);
    if (ctx.tariff_code) setHsCode(ctx.tariff_code);
    if (ctx.system) setTariffSystem(ctx.system);
    if (ctx.origin) setSupplierCountry(ctx.origin);
    if (ctx.destination) setDestination(ctx.destination);
    // fob_value en el contexto es el TOTAL de la operación; M04 pide precio por unidad.
    if (ctx.fob_value) setUnitPrice(totalToUnit(ctx.fob_value, ctx.quantity));
    if (ctx.quantity) setQuantity(ctx.quantity);
    if (ctx.incoterm && (SUPPORTED_INCOTERMS as readonly string[]).includes(ctx.incoterm)) setIncoterm(ctx.incoterm);
    if (ctx.currency) fx.setCurrency(ctx.currency);
    if (ctx.intl_freight != null) setIntlFreight(ctx.intl_freight);
    if (ctx.pre_shipment != null) setPreShipment(ctx.pre_shipment);
    if (ctx.insurance_kind === "percent" || ctx.insurance_kind === "amount") setInsuranceKind(ctx.insurance_kind);
    if (ctx.insurance_value != null) setInsuranceValue(ctx.insurance_value);
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImage(f);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleAnalyze = async () => {
    setError("");
    setApiError(null);
    setResult(null);
    if (!destination) { setError(c.error_dest); return; }
    if (!unitPrice || parseFloat(unitPrice) <= 0) { setError(c.error_fob); return; }
    if (!image && !description && !hsCode) { setError(c.error_product); return; }
    if (!incoterm || !(SUPPORTED_INCOTERMS as readonly string[]).includes(incoterm)) { setError(c.error_incoterm); return; }

    setLoading(true);
    try {
      const fd = new FormData();
      if (image) fd.append("image", image);
      fd.append("description", description);
      fd.append("tariff_system", tariffSystem);
      fd.append("hs_code", hsCode);
      fd.append("supplier_country", supplierCountry);
      fd.append("destination", destination);
      fd.append("incoterm", incoterm);
      fd.append("currency", fx.currency);
      fd.append("unit_price", unitPrice);
      fd.append("quantity", quantity);
      fd.append("intl_freight", intlFreight);
      fd.append("pre_shipment", preShipment);
      fd.append("insurance_kind", insuranceKind);
      fd.append("insurance_value", insuranceValue);
      fd.append("other_costs", JSON.stringify([
        { label: c.oc_import_clearance, amount: otherCosts.import_clearance },
        { label: c.oc_dest_port, amount: otherCosts.dest_port },
        { label: c.oc_dest_inland, amount: otherCosts.dest_inland },
      ]));
      fd.append("lang", lang);

      const res = await fetchWithDeadline("/api/viability", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data.error) {
        if (data?.code === "MISSING_INCOTERM") { setError(c.error_incoterm); return; }
        const view = describeAIError({ lang, status: res.status, payload: data });
        if (view.needsLogin) { window.location.href = "/login"; return; }
        setApiError(view);
        return;
      }
      setResult(data);
    } catch (err) {
      setApiError(describeAIError({ lang, thrown: err }));
    } finally {
      setLoading(false);
    }
  };

  const meta = incoterm && (SUPPORTED_INCOTERMS as readonly string[]).includes(incoterm) ? INCOTERM_META[incoterm as Incoterm] : null;
  const asked = incoterm && (SUPPORTED_INCOTERMS as readonly string[]).includes(incoterm) ? ASK_FOR_BASE[incoterm as Incoterm] : [];
  const alreadyInPrice = incoterm && (SUPPORTED_INCOTERMS as readonly string[]).includes(incoterm) ? ALREADY_IN_PRICE[incoterm as Incoterm] : [];

  const inputStyle: React.CSSProperties = { width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid rgba(59,123,246,0.3)", background: "#13294B", color: "#FFF", fontSize: 15 };
  const labelStyle: React.CSSProperties = { fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 6, display: "block" };
  const cardStyle: React.CSSProperties = { background: "#13294B", borderRadius: 14, padding: 22, border: "1px solid rgba(59,123,246,0.2)", marginBottom: 16 };
  const sectionTitle: React.CSSProperties = { fontSize: 15, fontWeight: 700, color: "#E3B341", marginBottom: 14, borderBottom: "1px solid rgba(227,179,65,0.2)", paddingBottom: 6 };

  const cost = result?.cost;
  const costPref = result?.cost_pref;

  // Márgenes: aritmética sobre el costo por unidad que ya estimó el motor.
  // Sin precio de venta ni margen objetivo informados, no se muestra nada.
  const margins = (() => {
    const sale = parseFloat(salePrice);
    const target = parseFloat(targetMargin);
    const hasSale = Number.isFinite(sale) && sale > 0;
    const hasTarget = Number.isFinite(target) && target >= 0 && target < 100;
    const qty = parseFloat(quantity);
    if (!hasSale && !hasTarget) return null;
    const row = (label: string, unitCost: number | null | undefined) => {
      if (unitCost == null) return null;
      const unit = hasSale ? sale - unitCost : null;
      return {
        label,
        unit,
        pct: hasSale ? ((sale - unitCost) / sale) * 100 : null,
        total: unit != null && Number.isFinite(qty) && qty > 0 ? unit * qty : null,
        suggested: hasTarget ? unitCost / (1 - target / 100) : null,
      };
    };
    const rows = [
      row(lang === "es" ? "Sin certificado de origen" : "Without certificate of origin", cost?.per_unit),
      costPref ? row(c.with_cert, costPref.per_unit) : null,
    ].filter((r): r is NonNullable<typeof r> => r !== null);
    return rows.length ? { rows } : null;
  })();

  const opCtx = () => ({
    tariff_code: result?.product?.hs_code || hsCode || "",
    system: "HS",
    origin: supplierCountry,
    destination,
    fob_value: unitToTotal(unitPrice, quantity),
    quantity,
    incoterm,
    currency: fx.currency,
    intl_freight: intlFreight,
    pre_shipment: preShipment,
    insurance_kind: insuranceKind,
    insurance_value: insuranceValue,
    base_rate: result?.product?.tariff?.status === "referential" && result.product.tariff.value != null ? String(result.product.tariff.value) : "",
    base_rate_status: result?.product?.tariff?.status ?? "not_determined",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0B1B33", color: "#FFFFFF", fontFamily: "Arial, sans-serif" }}>
      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 40px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "#FFF" }}>
          <div style={{ width: 32, height: 32, borderRadius: 7, background: "linear-gradient(135deg,#3B7BF6,#13294B)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: "#E3B341", border: "1px solid #E3B341" }}>GTH</div>
          <span style={{ fontWeight: 700, fontSize: 16 }}>Global Tariff Hub</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/modulos" style={{ fontSize: 15, color: "rgba(255,255,255,0.74)", textDecoration: "none" }}>{lang === "es" ? "◇ Todos los módulos" : "◇ All modules"}</Link>
          <div style={{ background: "#13294B", borderRadius: 16, padding: 3, border: "1px solid rgba(59,123,246,0.3)", display: "flex" }}>
            {(["ES", "EN"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l.toLowerCase()} onClick={() => setLang(l.toLowerCase() as Lang)} style={{ padding: "4px 12px", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", background: lang === l.toLowerCase() ? "#3B7BF6" : "transparent", color: lang === l.toLowerCase() ? "#FFF" : "rgba(255,255,255,0.74)" }}>{l}</button>
            ))}
          </div>
        </div>
      </nav>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ marginBottom: 36, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: "rgba(227,179,65,0.1)", border: "1px solid #E3B341", borderRadius: 20, padding: "4px 16px", fontSize: 13, fontWeight: 700, color: "#E3B341", marginBottom: 12 }}>{lang === "es" ? "📦 Módulo 04" : "📦 Module 04"}</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>{c.title}</h1>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.74)" }}>{c.subtitle}</p>
        </div>

        <div className="gth-stack" style={{ display: "grid", gridTemplateColumns: result ? "1fr 1fr" : "1fr", gap: 24 }}>
          {/* COLUMNA IZQUIERDA — FORMULARIO */}
          <div>
            {/* PASO 1 — PRODUCTO */}
            <div style={cardStyle}>
              <p style={sectionTitle}>{c.step1} — {lang === "es" ? "Producto a importar" : "Product to import"}</p>
              <div onClick={() => fileRef.current?.click()} style={{ border: "2px dashed rgba(59,123,246,0.4)", borderRadius: 10, padding: 20, textAlign: "center", cursor: "pointer", marginBottom: 16, background: imagePreview ? "transparent" : "rgba(59,123,246,0.04)", position: "relative", overflow: "hidden" }}>
                {imagePreview
                  ? <img src={imagePreview} alt="preview" style={{ maxHeight: 180, borderRadius: 8, maxWidth: "100%" }} />
                  : <>
                      <p style={{ fontSize: 28, marginBottom: 8 }}>📸</p>
                      <p style={{ fontSize: 15, color: "rgba(255,255,255,0.74)" }}>{c.upload_photo}</p>
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.68)", marginTop: 4 }}>JPG, PNG, WEBP</p>
                    </>}
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />
              </div>
              <label style={labelStyle}>{c.or_describe}</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={c.describe_placeholder} rows={3} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }} />
              <div style={{ marginTop: 16 }}>
                <label style={labelStyle}>{lang === "es" ? "Sistema de nomenclatura arancelaria" : "Tariff nomenclature system"}</label>
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  {["HS", "NCM", "TARIC"].map((s) => (
                    <button key={s} onClick={() => setTariffSystem(s)} style={{ flex: 1, padding: "8px", borderRadius: 8, border: `1px solid ${tariffSystem === s ? "#3B7BF6" : "rgba(255,255,255,0.15)"}`, background: tariffSystem === s ? "rgba(59,123,246,0.25)" : "transparent", color: tariffSystem === s ? "#FFF" : "rgba(255,255,255,0.74)", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label style={labelStyle}>{c.hs_known} ({lang === "es" ? "opcional" : "optional"})</label>
                <input type="text" value={hsCode} onChange={(e) => setHsCode(e.target.value)} placeholder={tariffSystem === "NCM" ? "ej: 63014000" : tariffSystem === "TARIC" ? "ej: 6301400010" : "ej: 630140"} style={{ ...inputStyle, fontFamily: "monospace", letterSpacing: 1 }} />
              </div>
            </div>

            {/* PASO 2 — DATOS COMERCIALES */}
            <div style={cardStyle}>
              <p style={sectionTitle}>{c.step2}</p>
              <div className="gth-stack" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={labelStyle}>{c.supplier_country}</label>
                  <select value={supplierCountry} onChange={(e) => setSupplierCountry(e.target.value)} style={{ ...inputStyle }}>
                    {ALL_COUNTRIES.map(co => <option key={co} value={co}>{countryLabel(co, lang)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>{c.destination} *</label>
                  <select value={destination} onChange={(e) => setDestination(e.target.value)} style={{ ...inputStyle, borderColor: !destination ? "rgba(239,68,68,0.5)" : "rgba(59,123,246,0.3)" }}>
                    <option value="">{lang === "es" ? "— Seleccioná —" : "— Select —"}</option>
                    {ALL_COUNTRIES.map(co => <option key={co} value={co}>{countryLabel(co, lang)}</option>)}
                    <option disabled>──────────</option>
                    {DEST_EXTRA.map(co => <option key={co} value={co}>{countryLabel(co, lang)}</option>)}
                  </select>
                </div>
              </div>

              {/* Incoterm — sin preselección */}
              <label style={labelStyle}>{c.incoterm_title} *</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                {SUPPORTED_INCOTERMS.map((code) => (
                  <button key={code} onClick={() => setIncoterm(code)} style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${incoterm === code ? "#3B7BF6" : "rgba(255,255,255,0.12)"}`, background: incoterm === code ? "rgba(59,123,246,0.25)" : "transparent", color: incoterm === code ? "#FFF" : "rgba(255,255,255,0.74)", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{code}</button>
                ))}
              </div>
              {!meta && <p style={{ fontSize: 14, color: "#ef4444", fontWeight: 600, marginBottom: 12 }}>⚠ {c.incoterm_pick}</p>}
              {meta && (
                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "10px 12px", marginBottom: 12 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{meta.code} — {lang === "es" ? meta.name_es : meta.name_en}</p>
                  <p style={{ fontSize: 14, color: "#2FB380", marginBottom: 3 }}>📤 {c.seller_covers}: {lang === "es" ? meta.seller_es : meta.seller_en}</p>
                  <p style={{ fontSize: 14, color: "#E3B341" }}>📥 {c.buyer_covers}: {lang === "es" ? meta.buyer_es : meta.buyer_en}</p>
                  {meta.scope_note_es && <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginTop: 3 }}>ℹ {lang === "es" ? meta.scope_note_es : meta.scope_note_en}</p>}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 0.9fr", gap: 12, alignItems: "end", marginBottom: 12 }}>
                <div>
                  <label style={labelStyle}>{inCur(c.unit_price)} *</label>
                  <input type="number" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder="8.00" style={{ ...inputStyle, borderColor: !unitPrice ? "rgba(239,68,68,0.5)" : "rgba(59,123,246,0.3)" }} />
                </div>
                <div>
                  <label style={labelStyle}>{c.quantity}</label>
                  <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="100" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>{c.currency}</label>
                  <select value={fx.currency} onChange={(e) => fx.setCurrency(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                    {FX_CURRENCIES.map((cu) => <option key={cu}>{cu}</option>)}
                  </select>
                </div>
              </div>

              {/* Componentes según Incoterm */}
              {meta && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12 }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.82)", marginBottom: 10 }}>{c.section_components}</p>
                  {alreadyInPrice.length > 0 && (
                    <p style={{ fontSize: 13, color: "#2FB380", marginBottom: 10, lineHeight: 1.5 }}>✓ {c.already_in_price}: {alreadyInPriceLabels(alreadyInPrice, lang).join(" · ")}</p>
                  )}
                  {asked.length === 0 && <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)" }}>{c.nothing_to_add}</p>}
                  {asked.includes("pre_shipment") && (
                    <div style={{ marginBottom: 12 }}>
                      <label style={labelStyle}>{inCur(c.pre_shipment)}</label>
                      <input type="number" value={preShipment} onChange={(e) => setPreShipment(e.target.value)} placeholder="" style={inputStyle} />
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.68)", marginTop: 3 }}>{c.pre_shipment_help}</p>
                    </div>
                  )}
                  {asked.includes("international_freight") && (
                    <div style={{ marginBottom: 12 }}>
                      <label style={labelStyle}>{inCur(c.intl_freight)}</label>
                      <input type="number" value={intlFreight} onChange={(e) => setIntlFreight(e.target.value)} placeholder="" style={inputStyle} />
                    </div>
                  )}
                  {asked.includes("insurance") && (
                    <div style={{ marginBottom: 4 }}>
                      <label style={labelStyle}>{insuranceKind === "amount" ? inCur(c.insurance) : c.insurance}</label>
                      <div style={{ display: "flex", gap: 8 }}>
                        <div style={{ display: "flex", borderRadius: 8, overflow: "hidden", border: "1px solid rgba(59,123,246,0.3)" }}>
                          {(["amount", "percent"] as const).map((k) => (
                            <button key={k} onClick={() => setInsuranceKind(k)} style={{ padding: "0 12px", border: "none", background: insuranceKind === k ? "rgba(59,123,246,0.35)" : "transparent", color: insuranceKind === k ? "#FFF" : "rgba(255,255,255,0.74)", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>{k === "amount" ? c.insurance_kind_amount : c.insurance_kind_percent}</button>
                          ))}
                        </div>
                        <input type="number" value={insuranceValue} onChange={(e) => setInsuranceValue(e.target.value)} placeholder="" step="0.1" style={{ ...inputStyle, flex: 1 }} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Otros costos de la operación */}
            <div style={cardStyle}>
              <p style={sectionTitle}>{c.section_other}</p>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginBottom: 12 }}>{c.other_help}</p>
              {([
                ["import_clearance", c.oc_import_clearance],
                ["dest_port", c.oc_dest_port],
                ["dest_inland", c.oc_dest_inland],
              ] as [OtherCostKey, string][]).map(([k, label]) => (
                <div key={k} style={{ marginBottom: 10 }}>
                  <label style={labelStyle}>{inCur(label)}</label>
                  <input type="number" value={otherCosts[k]} onChange={(e) => setOtherCosts((s) => ({ ...s, [k]: e.target.value }))} placeholder="" style={inputStyle} />
                </div>
              ))}
            </div>

            {/* Venta (opcional) — sólo para márgenes; no entra al cálculo de costos */}
            <div style={cardStyle}>
              <p style={sectionTitle}>{c.section_sale}</p>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginBottom: 12 }}>{c.sale_help}</p>
              <div className="gth-stack" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "end" }}>
                <div>
                  <label style={labelStyle}>{inCur(c.sale_price)}</label>
                  <input type="number" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} placeholder="" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>{c.target_margin}</label>
                  <input type="number" value={targetMargin} onChange={(e) => setTargetMargin(e.target.value)} placeholder="" min="0" max="99" style={inputStyle} />
                </div>
              </div>
            </div>

            {error && <p style={{ color: "#ef4444", fontSize: 15, marginBottom: 16, padding: "10px 14px", background: "rgba(239,68,68,0.08)", borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)" }}>{error}</p>}
            {apiError && <ApiErrorBox view={apiError} lang={lang} onRetry={handleAnalyze} retrying={loading} />}

            <button onClick={handleAnalyze} disabled={loading} style={{ width: "100%", padding: "16px", borderRadius: 10, border: "none", background: loading ? "rgba(59,123,246,0.3)" : "linear-gradient(135deg,#3B7BF6,#2557C7)", color: "#FFF", fontSize: 17, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? `⏳ ${c.analyzing}` : `🔍 ${c.analyze}`}
            </button>
          </div>

          {/* COLUMNA DERECHA — RESULTADO */}
          {result && (
            <div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
                <button onClick={() => exportViabilityPDF(result, { supplierCountry, destination, tariffSystem, fobUnit: unitPrice, quantity, lang, currency: fx.currency, fxRate: fx.fxRate })} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(227,179,65,0.4)", background: "rgba(227,179,65,0.1)", color: "#E3B341", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
                  📄 {c.export_pdf}
                </button>
              </div>

              {/* Producto identificado (Bloque 2 — intacto) */}
              <div style={cardStyle}>
                <p style={sectionTitle}>🤖 {c.product_identified}</p>
                <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{result.product.product_name || result.product.description}</p>
                {result.product.description && result.product.product_name && (
                  <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 12 }}>{result.product.description}</p>
                )}
                {(() => {
                  const sys = result.product.tariff_system || tariffSystem;
                  const primaryCode = sys === "NCM" ? result.product.ncm_code : sys === "TARIC" ? result.product.taric_code : result.product.hs_code;
                  return primaryCode ? (
                    <div style={{ background: "rgba(59,123,246,0.12)", border: "2px solid rgba(59,123,246,0.5)", borderRadius: 10, padding: "12px 16px", marginBottom: 12 }}>
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginBottom: 4 }}>{lang === "es" ? "Posición arancelaria identificada" : "Identified tariff position"} — {sys}</p>
                      <p style={{ fontSize: 22, fontWeight: 800, color: "#3B7BF6", fontFamily: "monospace", letterSpacing: 2 }}>{primaryCode}</p>
                      {result.product.chapter && <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>{result.product.chapter}</p>}
                    </div>
                  ) : null;
                })()}
                <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 14px", marginBottom: 10 }}>
                  <TariffValue datum={result.product.tariff} lang={lang} label={c.tariff_rate} />
                </div>
                {result.product.requires_permits?.length > 0 && (
                  <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "10px 14px" }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#ef4444", marginBottom: 6 }}>⚠ {c.requires_permits}</p>
                    {result.product.requires_permits.map((p: string, i: number) => (
                      <p key={i} style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>• {p}</p>
                    ))}
                  </div>
                )}
                {result.product.import_restrictions && (
                  <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "10px 14px", marginTop: 8 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#ef4444", marginBottom: 6 }}>⚠ {c.restrictions}</p>
                    <p style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", lineHeight: 1.5 }}>{result.product.import_restrictions}</p>
                  </div>
                )}
                {(!result.product.requires_permits || result.product.requires_permits.length === 0) && !result.product.import_restrictions && (
                  result.product.restrictions_checked
                    ? <p style={{ fontSize: 14, color: "#2FB380" }}>✓ {c.no_permits}</p>
                    : <p style={{ fontSize: 14, color: "#E3B341", lineHeight: 1.5 }}>⚠ {c.permits_unchecked}</p>
                )}
              </div>

              {/* Estimación — motor canónico (mismo bloque que M3) */}
              {cost && (
                <div style={cardStyle}>
                  <p style={sectionTitle}>📦 {lang === "es" ? "Estimación dentro del alcance de GTH" : "Estimate within GTH's scope"} · {result.commercial?.incoterm} · {cur}</p>
                  {cost.scope_note_es && <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginBottom: 8 }}>ℹ {lang === "es" ? cost.scope_note_es : cost.scope_note_en}</p>}

                  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                    <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{lang === "es" ? "Precio comercial cotizado" : "Quoted commercial price"} ({result.commercial?.incoterm})</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{fmt(result.commercial?.declared_value || 0)}</span>
                  </div>
                  {cost.already_in_price.length > 0 && (
                    <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", margin: "4px 0 6px", lineHeight: 1.5 }}>
                      ✓ {lang === "es" ? "Ya en el precio" : "Already in price"}: {alreadyInPriceLabels(cost.already_in_price, lang).join(" · ")} — {lang === "es" ? "no se vuelve a sumar" : "not added again"}.
                    </p>
                  )}
                  {cost.added_to_base.map((li: any) => (
                    <div key={li.key} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>+ {lang === "es" ? li.label_es : li.label_en}</span>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{fmt(li.amount)}</span>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", marginTop: 2 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.7)" }}>{c.base_known}</span>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#3B7BF6" }}>{fmt(cost.base_known)}</span>
                  </div>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginBottom: 10, lineHeight: 1.5 }}>{c.base_note}</p>

                  {cost.missing_base_components.length > 0 && (
                    <div style={{ background: "rgba(227,179,65,0.1)", border: "1px solid rgba(227,179,65,0.3)", borderRadius: 8, padding: "8px 12px", marginBottom: 10 }}>
                      <p style={{ fontSize: 13, color: "#E3B341", lineHeight: 1.5 }}>{c.not_informed}: {(lang === "es" ? cost.missing_base_components : cost.missing_base_components_en).join(", ")}. {lang === "es" ? "La estimación puede variar al incorporarlo(s). No se asume ningún valor." : "The estimate may change once added. No value is assumed."}</p>
                    </div>
                  )}

                  {cost.completeness === "not_computable" ? (
                    <p style={{ fontSize: 14, color: "#e2e8f0", lineHeight: 1.6 }}>{lang === "es" ? cost.note_es : cost.note_en}</p>
                  ) : (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                        <span style={{ fontSize: 15, color: "rgba(255,255,255,0.82)" }}>{c.tariff_amount} ({cost.duty.rate}% · {lang === "es" ? "referencial" : "referential"})</span>
                        <span style={{ fontSize: 15, fontWeight: 700, color: "#ef4444" }}>{fmt(cost.duty.amount ?? 0)}</span>
                      </div>
                      <div style={{ marginTop: 12, padding: "14px 16px", background: "linear-gradient(135deg, rgba(59,123,246,0.2), rgba(59,123,246,0.08))", borderRadius: 10, border: "1px solid rgba(59,123,246,0.4)" }}>
                        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginBottom: 2 }}>{c.op_estimate}{cost.completeness === "partial" ? ` · ${c.provisional}` : ""}</p>
                        <p style={{ fontSize: 28, fontWeight: 800, color: cost.completeness === "partial" ? "#E3B341" : "#FFF" }}>{cur} {fmt(cost.operation_estimate ?? 0)}</p>
                        {cost.per_unit != null && <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>{c.unit_cost}: {cur} {fmt(cost.per_unit)}</p>}
                        {fx.usdEquiv(cost.operation_estimate ?? 0) && <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)", marginTop: 4 }}>≈ {fx.usdEquiv(cost.operation_estimate ?? 0)} {lang === "es" ? "(equivalente de referencia)" : "(reference equivalent)"}</p>}
                      </div>
                      {cost.completeness === "partial" && <p style={{ fontSize: 13, color: "#E3B341", marginTop: 8, lineHeight: 1.5 }}>{lang === "es" ? cost.note_es : cost.note_en}</p>}

                      {costPref?.operation_estimate != null && cost.operation_estimate != null && (
                        <div style={{ marginTop: 12, padding: "12px 14px", background: "rgba(47,179,128,0.08)", borderRadius: 10, border: "1px solid rgba(47,179,128,0.3)" }}>
                          {result.preferential && <TariffValue datum={result.preferential} lang={lang} label={c.pref_rate} />}
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0 4px" }}>
                            <span style={{ fontSize: 15, color: "#2FB380" }}>{c.with_cert} ({costPref.duty.rate}%)</span>
                            <span style={{ fontSize: 16, fontWeight: 800 }}>{fmt(costPref.operation_estimate)}</span>
                          </div>
                          {costPref.per_unit != null && <p style={{ fontSize: 14, color: "rgba(255,255,255,0.74)" }}>{c.unit_cost}: {cur} {fmt(costPref.per_unit)}</p>}
                          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 6 }}>
                            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{c.saving}</span>
                            <span style={{ fontSize: 15, fontWeight: 700, color: "#2FB380" }}>{fmt(cost.operation_estimate - costPref.operation_estimate)}</span>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {cost.other_costs_declared.length > 0 && (
                    <div style={{ marginTop: 16, background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.7)", marginBottom: 8 }}>{c.other_declared}</p>
                      {cost.other_costs_declared.map((li: any) => (
                        <div key={li.key} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}>
                          <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{li.label_es}</span>
                          <span style={{ fontSize: 14, fontWeight: 600 }}>{fmt(li.amount)}</span>
                        </div>
                      ))}
                      {cost.total_with_other_costs != null && (
                        <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: 8, paddingTop: 8 }}>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 14, fontWeight: 700 }}>{c.total_with_other}</span>
                            <span style={{ fontSize: 16, fontWeight: 800 }}>{fmt(cost.total_with_other_costs)}</span>
                          </div>
                          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", marginTop: 2 }}>{c.total_with_other_sub}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <p style={{ fontSize: 13, color: "#E3B341", marginTop: 12, lineHeight: 1.55 }}>{result.not_included_notice}</p>
                  <LegalDisclaimer lang={lang as "es" | "en"} compact />
                </div>
              )}

              {margins && (
                <div style={cardStyle}>
                  <p style={sectionTitle}>📈 {c.margins_title}{cost?.completeness === "partial" ? ` · ${c.provisional}` : ""}</p>
                  <p style={{ fontSize: 14, color: "#FCD34D", background: "rgba(227,179,65,0.12)", border: "1px solid rgba(227,179,65,0.4)", borderRadius: 8, padding: "9px 12px", marginBottom: 12, lineHeight: 1.55 }}>
                    ⚠ {c.margins_warn}
                    {cost?.missing_base_components?.length > 0 && ` ${c.margins_warn_missing}: ${(lang === "es" ? cost.missing_base_components : cost.missing_base_components_en).join(", ")}.`}
                  </p>
                  {margins.rows.map((m) => (
                    <div key={m.label} style={{ marginBottom: 10 }}>
                      {margins.rows.length > 1 && <p style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.74)", marginBottom: 4 }}>{m.label}</p>}
                      {m.unit != null && (
                        <>
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{c.margin_unit}</span>
                            <span style={{ fontSize: 15, fontWeight: 700, color: m.unit >= 0 ? "#E3B341" : "#ef4444" }}>{cur} {fmt(m.unit)}</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                            <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{c.margin_pct}</span>
                            <span style={{ fontSize: 15, fontWeight: 700, color: m.unit >= 0 ? "#E3B341" : "#ef4444" }}>{m.pct!.toLocaleString(lang === "es" ? "es-AR" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</span>
                          </div>
                          {m.total != null && (
                            <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                              <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{c.margin_total}</span>
                              <span style={{ fontSize: 15, fontWeight: 700 }}>{cur} {fmt(m.total)}</span>
                            </div>
                          )}
                        </>
                      )}
                      {m.suggested != null && (
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                          <span style={{ fontSize: 14, color: "rgba(255,255,255,0.82)" }}>{c.suggested_price} {c.suggested_for} {targetMargin}%</span>
                          <span style={{ fontSize: 15, fontWeight: 800, color: "#E3B341" }}>{cur} {fmt(m.suggested)}</span>
                        </div>
                      )}
                    </div>
                  ))}
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", lineHeight: 1.5 }}>{c.margins_note}</p>
                </div>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                <Link href={`/modulo02${buildOpQuery(opCtx())}`} style={{ flex: 1, padding: "12px", borderRadius: 8, background: "rgba(47,179,128,0.15)", border: "1px solid rgba(47,179,128,0.3)", color: "#2FB380", fontSize: 15, fontWeight: 700, textDecoration: "none", textAlign: "center" }}>
                  {c.to_m2}
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 40px", textAlign: "center", marginTop: 40 }}>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.74)", lineHeight: 1.6 }}>© {new Date().getFullYear()} Global Tariff Hub — {lang === "es" ? "Datos de referencia. No reemplaza consulta profesional." : "Reference data. Does not replace professional advice."}</p>
      </footer>
    </div>
  );
}

export default function Modulo04({ defaultLang = "es" }: { defaultLang?: Lang }) {
  return <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0B1B33" }} />}><ModuloInner defaultLang={defaultLang} /></Suspense>;
}
