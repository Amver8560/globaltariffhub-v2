import type React from "react";
import Link from "next/link";
import { PUBLIC_ACCESS_MODE } from "@/lib/accessMode";
import AccountNav from "@/components/AccountNav";
import HomeMotion from "@/components/HomeMotion";
import PageLang from "@/components/PageLang";

// ─────────────────────────────────────────────────────────────
// GTH — Home (Server Component, SSR completo para rastreo/SEO).
// Sin estado de cliente: el selector ES/EN son enlaces a "/" y "/en".
// Responsive por CSS (media queries) — misma identidad visual.
// ─────────────────────────────────────────────────────────────

type Lang = "es" | "en";

const C = {
  bg: "#0B1B33",
  bgCard: "#0B1B33",
  blue: "#3B7BF6",
  blueBright: "#3B7BF6",
  gold: "#E3B341",
  white: "#FFFFFF",
  textSec: "#A3B2CC",
  textMuted: "rgba(163,178,204,0.55)",
  border: "rgba(59,123,246,0.25)",
  borderGold: "rgba(227,179,65,0.35)",
};

const T = {
  es: {
    nav_tagline: "Comercio internacional ágil",
    nav: [
      ["#como-funciona", "Cómo funciona"],
      ["#modulos", "Módulos"],
      ["#para-quien", "Para quién"],
      ["/biblioteca", "Biblioteca"],
      ["#fuentes", "Fuentes"],
      ["#mision", "Nuestra misión"],
    ] as [string, string][],
    nav_login: "Iniciar sesión",
    nav_cta: "Crear cuenta →",
    nav_panel: "Ir a mi panel →",

    hero_eyebrow_open: "Acceso anticipado · Gratis por tiempo limitado",
    hero_eyebrow_closed: "Próximo lanzamiento",
    h1: "Explorá una operación de comercio exterior desde tu producto.",
    hero_sub:
      "Aunque no sepas por dónde empezar, Global Tariff Hub te acompaña a descubrir qué necesitás saber para comprender y evaluar una importación o exportación.",
    hero_support:
      "Subí una foto o describí un producto. GTH te ayuda a identificarlo, explorar su clasificación arancelaria, analizar el corredor comercial, conocer requisitos y acuerdos, estimar costos y analizar la operación antes de decidir avanzar.",
    hero_support_closed:
      "Global Tariff Hub se encuentra en preparación para su lanzamiento. Conocé cómo funciona y registrate para recibir novedades.",
    signature: "From Product to Trade Intelligence™",
    cta_primary_open: "Explorar GTH →",
    cta_primary_closed: "Quiero conocer el lanzamiento →",
    cta_secondary: "Ver cómo funciona ↓",
    cta_microcopy_open:
      "Acceso anticipado gratuito · 3 consultas incluidas al crear tu cuenta",
    cta_microcopy_closed: "Registrate para recibir novedades del lanzamiento",

    steps: [
      "Subí una foto o describí tu producto",
      "GTH te ayuda a identificarlo y clasificarlo",
      "Explorá aranceles, acuerdos, requisitos y costos",
      "Analizá la operación antes de decidir",
    ],

    why_h2: "No necesitás saber todas las preguntas para poder empezar.",
    why_p1:
      "El comercio exterior reúne clasificación arancelaria, impuestos, acuerdos comerciales, documentación, requisitos, Incoterms, costos y muchas otras variables.",
    why_p2:
      "Para quien está comenzando, el primer problema muchas veces no es encontrar una respuesta. Es saber qué necesita preguntar.",
    why_p3:
      "GTH no presupone que el usuario sabe qué preguntar. Lo acompaña a descubrir qué necesita saber para comprender y evaluar una operación de comercio exterior.",

    how_eyebrow: "CÓMO FUNCIONA",
    how_h2: "¿Cómo funciona Global Tariff Hub?",
    how_intro:
      "Antes de avanzar con una operación internacional aparecen muchas preguntas. GTH ayuda a organizarlas y explorarlas en un mismo recorrido.",
    questions: [
      [
        "¿Puedo importar este producto?",
        "Seleccionás país de origen, país de destino y tipo de operación. GTH ayuda a clasificar el producto, identificar su código HS/NCM/TARIC y explorar las condiciones aplicables a ese corredor comercial.",
      ],
      [
        "¿Puedo exportarlo?",
        "Indicás el país desde donde exportás y el país de destino. GTH ayuda a identificar requisitos de entrada, restricciones y documentación que puede ser necesaria para analizar la operación.",
      ],
      [
        "¿Qué arancel tendría?",
        "Según el país de destino y la clasificación arancelaria del producto, GTH muestra el arancel de referencia y, si hay un acuerdo, la tasa preferencial. Los impuestos internos, como el IVA, se consultan aparte.",
      ],
      [
        "¿Necesito certificados?",
        "GTH ayuda a identificar certificaciones, permisos o licencias que podrían ser necesarias según el producto y el país de destino, como certificados sanitarios, de origen o requisitos técnicos.",
      ],
      [
        "¿Existen restricciones?",
        "GTH permite explorar restricciones y tratamientos especiales vinculados al producto y al corredor origen-destino, incluyendo licencias, cuotas u otras condiciones cuando corresponda.",
      ],
      [
        "¿Cuánto podría costar?",
        "La Calculadora CIF permite estimar el costo de la operación a partir del precio de compra, el flete, el seguro y el arancel, según el Incoterm. No incluye IVA ni otros impuestos internos.",
      ],
      [
        "¿Hay beneficios arancelarios disponibles?",
        "GTH ayuda a identificar acuerdos comerciales y tratamientos preferenciales que pueden reducir el arancel aplicable cuando existen condiciones para acceder al beneficio.",
      ],
    ] as [string, string][],
    how_disclaimer:
      "GTH es una herramienta de análisis previo. Sus resultados ayudan a comprender y evaluar una operación y no sustituyen la validación de las autoridades ni el asesoramiento profesional cuando corresponda.",

    product_h2: "Empezá por un producto. Terminá comprendiendo mucho más que su arancel.",
    product_p:
      "Clasificación, acuerdos comerciales, requisitos, costos y viabilidad forman parte de una misma pregunta: ¿qué implicaría convertir este producto en una operación internacional?",

    mod_eyebrow: "FUNCIONALIDADES",
    mod_h2: "Cuatro módulos para explorar una operación.",
    mod_sub:
      "Podés utilizar cada módulo según lo que necesites analizar o recorrer distintas capacidades de GTH para construir una visión más completa de la operación.",
    modules: [
      {
        href: "/modulo01",
        color: C.blueBright,
        name: "Clasificación Arancelaria de Productos con IA",
        question: "¿Qué arancel paga este producto?",
        copy:
          "Subí una foto o describí el producto. GTH utiliza inteligencia artificial para ayudarte a identificar su clasificación arancelaria, explorar el arancel, la documentación y los posibles beneficios aplicables a la operación.",
        tags: ["HS Code", "NCM Mercosur", "TARIC Europa", "Acuerdos Comerciales"],
      },
      {
        href: "/modulo02",
        color: C.gold,
        name: "Ahorro arancelario según el país de origen",
        question: "¿Podés pagar menos aranceles de importación?",
        copy:
          "Algunos acuerdos comerciales permiten reducir o eliminar determinados aranceles. GTH ayuda a comparar la tasa aplicable sin tratamiento preferencial con la tasa preferencial disponible cuando existen datos para ese corredor comercial.",
        tags: ["MERCOSUR", "TLC", "SGP", "Ahorro arancelario"],
      },
      {
        href: "/modulo03",
        color: "#2FB380",
        name: "Calculadora CIF",
        question: "¿Cuánto podría costar traerlo?",
        copy:
          "El precio del proveedor es solo una parte de la operación. La Calculadora CIF permite estimar el costo con precio, flete, seguro y arancel. No incluye IVA ni otros impuestos internos.",
        tags: ["Incoterms", "CIF", "FOB", "Arancel"],
      },
      {
        href: "/modulo04",
        color: "#a78bfa",
        name: "Viabilidad de Importación",
        question: "¿Cómo se ven los números de la operación?",
        copy:
          "Ingresá precio, cantidad y destino para estimar costos, explorar márgenes y conocer restricciones o requisitos que pueden influir en la viabilidad de la operación.",
        tags: ["Restricciones", "Organismos", "Precio sugerido", "Márgenes"],
      },
    ],
    mod_open: "Abrir módulo →",
    mod_cta: "Elegí un módulo y empezá →",

    aud_eyebrow: "PARA QUIÉN",
    aud_h2: "Pensado especialmente para quienes necesitan empezar a comprender una operación.",
    aud_primary: [
      ["Emprendedores", "Explorá una oportunidad internacional antes de comprometer recursos."],
      ["PyMEs", "Comprendé mejor los requisitos, costos y variables de una operación antes de avanzar."],
    ] as [string, string][],
    aud_secondary_title: "También puede ayudar a",
    aud_secondary: [
      ["Equipos de compras", "Evaluá productos y operaciones antes de negociar."],
      ["Equipos de comercio exterior", "Centralizá información para realizar análisis preliminares."],
      ["Consultores", "Acelerá análisis iniciales y organizá información para tus clientes."],
      ["Despachantes", "Utilizá GTH como herramienta complementaria de análisis preliminar."],
    ] as [string, string][],

    src_eyebrow: "DATOS, FUENTES Y METODOLOGÍA",
    src_h2: "Sabé de dónde viene la información que estás usando.",
    src_p1:
      "GTH combina información proveniente de fuentes externas de comercio internacional con lógica propia de análisis y capacidades asistidas por inteligencia artificial.",
    src_p2:
      "Cuando un resultado utiliza datos provenientes de una fuente identificable, GTH procura mostrar su procedencia y período de referencia. Cuando el resultado corresponde a una estimación asistida por IA, se identifica como tal.",
    src_list_title: "Fuentes, nomenclaturas y bases de referencia",
    sources: [
      [
        "WITS / UNCTAD TRAINS",
        "Tasas arancelarias MFN y preferenciales cuando existen datos disponibles para el producto y corredor analizado. Se informa el año de referencia.",
      ],
      ["NCM / MERCOSUR", "Nomenclatura utilizada para clasificación arancelaria regional."],
      [
        "TARIC / Unión Europea",
        "Información arancelaria y nomenclatura de referencia para operaciones vinculadas con la Unión Europea.",
      ],
      ["OMC / WTO", "Tasas MFN de referencia por código arancelario, conforme a sus condiciones de uso."],
    ] as [string, string][],
    src_ai_title: "Análisis asistido por inteligencia artificial",
    src_ai_p:
      "GTH utiliza inteligencia artificial para asistir determinados procesos de clasificación, interpretación y análisis. Los resultados generados mediante IA se identifican como orientativos cuando requieren validación.",
    src_disclaimer:
      "Las determinaciones arancelarias definitivas, requisitos regulatorios y demás condiciones aplicables a una operación deben verificarse ante las autoridades y profesionales competentes.",

    mission_eyebrow: "POR QUÉ EXISTIMOS",
    mission_h2: "Nuestra misión",
    mission_lead: "Hacer más accesible el conocimiento necesario para explorar el comercio internacional.",
    mission_p1:
      "Global Tariff Hub nació para transformar conocimiento complejo y disperso en un recorrido más claro para quienes necesitan evaluar una operación internacional.",
    mission_p2:
      "Especialmente emprendedores y PyMEs que identifican un producto o una oportunidad, pero todavía necesitan comprender qué implica convertirlos en una operación de comercio exterior.",

    vision_h2: "Nuestra visión",
    vision_p:
      "Imaginamos un mundo donde más empresas puedan explorar oportunidades internacionales sin que la complejidad inicial del comercio exterior sea una barrera para empezar.",

    lib_eyebrow: "BIBLIOTECA",
    lib_h2: "Biblioteca Digital GTH",
    lib_p: "Conocimiento para comprender, explorar y evaluar operaciones de comercio internacional.",
    lib_cta: "Ir a la Biblioteca →",

    final_eyebrow_open: "ACCESO ANTICIPADO",
    final_eyebrow_closed: "PRÓXIMO LANZAMIENTO",
    final_h2: "Explorá Global Tariff Hub",
    final_p_open:
      "Durante esta apertura anticipada podés crear tu cuenta y usar 3 consultas gratuitas en cualquiera de los módulos.",
    final_p_closed:
      "Global Tariff Hub se encuentra en preparación para su lanzamiento. Conocé cómo funciona y registrate para recibir novedades.",
    final_btn_open: "Crear cuenta y explorar →",
    final_btn_closed: "Quiero conocer el lanzamiento →",
    final_micro_open: "3 consultas gratis · Sin tarjeta de crédito",
    final_micro_closed: "Te avisamos cuando abra la plataforma",

    closing_a: "Nuestra misión no es calcular aranceles.",
    closing_b: "Nuestra misión es reducir la incertidumbre del comercio internacional.",

    footer_links: [
      ["/privacidad", "Privacidad"],
      ["/terminos", "Términos"],
      ["/legales", "Aviso Legal"],
      ["/biblioteca", "Biblioteca"],
    ] as [string, string][],
    footer_copy: `© ${new Date().getFullYear()} Global Tariff Hub. Todos los derechos reservados.`,
    footer_disclaimer:
      "GTH proporciona herramientas de apoyo para análisis de comercio internacional. La clasificación arancelaria definitiva y los requisitos regulatorios deben ser verificados por profesionales competentes. Los resultados generados por IA son orientativos y no constituyen asesoramiento legal, tributario ni aduanero.",
  },

  en: {
    nav_tagline: "Agile international trade",
    nav: [
      ["#como-funciona", "How it works"],
      ["#modulos", "Modules"],
      ["#para-quien", "Who it's for"],
      ["/biblioteca", "Library"],
      ["#fuentes", "Sources"],
      ["#mision", "Our mission"],
    ] as [string, string][],
    nav_login: "Sign in",
    nav_cta: "Create account →",
    nav_panel: "Go to my dashboard →",

    hero_eyebrow_open: "Early access · Free for a limited time",
    hero_eyebrow_closed: "Upcoming launch",
    h1: "Explore an international trade operation, starting from your product.",
    hero_sub:
      "Even if you don't know where to start, Global Tariff Hub helps you discover what you need to know to understand and evaluate an import or export.",
    hero_support:
      "Upload a photo or describe a product. GTH helps you identify it, explore its tariff classification, analyze the trade corridor, learn requirements and agreements, estimate costs and analyze the operation before deciding to move forward.",
    hero_support_closed:
      "Global Tariff Hub is being prepared for launch. Learn how it works and sign up to get updates.",
    signature: "From Product to Trade Intelligence™",
    cta_primary_open: "Explore GTH →",
    cta_primary_closed: "Get launch updates →",
    cta_secondary: "See how it works ↓",
    cta_microcopy_open: "Free early access · 3 queries included when you create your account",
    cta_microcopy_closed: "Sign up to receive launch updates",

    steps: [
      "Upload a photo or describe your product",
      "GTH helps you identify and classify it",
      "Explore tariffs, agreements, requirements and costs",
      "Analyze the operation before deciding",
    ],

    why_h2: "You don't need to know all the questions to get started.",
    why_p1:
      "International trade brings together tariff classification, taxes, trade agreements, documentation, requirements, Incoterms, costs and many other variables.",
    why_p2:
      "For someone starting out, the first problem is often not finding an answer. It's knowing what to ask.",
    why_p3:
      "GTH does not assume the user knows what to ask. It helps them discover what they need to know to understand and evaluate an international trade operation.",

    how_eyebrow: "HOW IT WORKS",
    how_h2: "How does Global Tariff Hub work?",
    how_intro:
      "Before moving forward with an international operation, many questions come up. GTH helps organize and explore them in a single flow.",
    questions: [
      [
        "Can I import this product?",
        "You select the origin country, destination country and type of operation. GTH helps classify the product, identify its HS/NCM/TARIC code and explore the conditions that apply to that trade corridor.",
      ],
      [
        "Can I export it?",
        "You indicate the country you export from and the destination country. GTH helps identify entry requirements, restrictions and documentation that may be needed to analyze the operation.",
      ],
      [
        "What tariff would apply?",
        "Based on the destination country and the product's tariff classification, GTH shows the reference tariff and, where an agreement exists, the preferential rate. Internal taxes such as VAT need to be checked separately.",
      ],
      [
        "Do I need certificates?",
        "GTH helps identify certifications, permits or licenses that could be required depending on the product and destination country, such as sanitary, origin or technical requirements.",
      ],
      [
        "Are there restrictions?",
        "GTH lets you explore restrictions and special treatments linked to the product and the origin-destination corridor, including licenses, quotas or other conditions where applicable.",
      ],
      [
        "What could it cost?",
        "The CIF Calculator lets you estimate the operation cost from the purchase price, freight, insurance and tariff, based on the Incoterm. It does not include VAT or other internal taxes.",
      ],
      [
        "Are there tariff benefits available?",
        "GTH helps identify trade agreements and preferential treatments that may reduce the applicable tariff when the conditions to access the benefit exist.",
      ],
    ] as [string, string][],
    how_disclaimer:
      "GTH is a preliminary analysis tool. Its results help you understand and evaluate an operation and do not replace validation by the authorities or professional advice where applicable.",

    product_h2: "Start with a product. End up understanding much more than its tariff.",
    product_p:
      "Classification, trade agreements, requirements, costs and viability are all part of the same question: what would it take to turn this product into an international operation?",

    mod_eyebrow: "FEATURES",
    mod_h2: "Four modules to explore an operation.",
    mod_sub:
      "You can use each module for what you need to analyze, or work through GTH's different capabilities to build a fuller view of the operation.",
    modules: [
      {
        href: "/modulo01",
        color: C.blueBright,
        name: "AI Product Tariff Classification",
        question: "What tariff does this product pay?",
        copy:
          "Upload a photo or describe the product. GTH uses artificial intelligence to help you identify its tariff classification and explore the tariff, documentation and potential benefits that apply to the operation.",
        tags: ["HS Code", "NCM Mercosur", "TARIC Europe", "Trade Agreements"],
      },
      {
        href: "/modulo02",
        color: C.gold,
        name: "Tariff savings by country of origin",
        question: "Can you pay lower import tariffs?",
        copy:
          "Some trade agreements allow reducing or eliminating certain tariffs. GTH helps compare the rate that applies without preferential treatment with the preferential rate available when data exists for that trade corridor.",
        tags: ["MERCOSUR", "FTA", "GSP", "Tariff savings"],
      },
      {
        href: "/modulo03",
        color: "#2FB380",
        name: "CIF Calculator",
        question: "What could it cost to bring it in?",
        copy:
          "The supplier price is only part of the operation. The CIF Calculator lets you estimate the cost with price, freight, insurance and tariff. It does not include VAT or other internal taxes.",
        tags: ["Incoterms", "CIF", "FOB", "Tariff"],
      },
      {
        href: "/modulo04",
        color: "#a78bfa",
        name: "Import Viability",
        question: "How do the operation's numbers look?",
        copy:
          "Enter price, quantity and destination to estimate costs, explore margins and learn about restrictions or requirements that may affect the operation's viability.",
        tags: ["Restrictions", "Agencies", "Suggested price", "Margins"],
      },
    ],
    mod_open: "Open module →",
    mod_cta: "Pick a module and get started →",

    aud_eyebrow: "WHO IT'S FOR",
    aud_h2: "Built especially for those who need to start understanding an operation.",
    aud_primary: [
      ["Entrepreneurs", "Explore an international opportunity before committing resources."],
      ["SMEs", "Better understand the requirements, costs and variables of an operation before moving forward."],
    ] as [string, string][],
    aud_secondary_title: "It can also help",
    aud_secondary: [
      ["Procurement teams", "Evaluate products and operations before negotiating."],
      ["Foreign trade teams", "Centralize information for preliminary analysis."],
      ["Consultants", "Speed up initial analysis and organize information for your clients."],
      ["Customs brokers", "Use GTH as a complementary preliminary analysis tool."],
    ] as [string, string][],

    src_eyebrow: "DATA, SOURCES AND METHODOLOGY",
    src_h2: "Know where the information you're using comes from.",
    src_p1:
      "GTH combines information from external international trade sources with its own analysis logic and AI-assisted capabilities.",
    src_p2:
      "When a result uses data from an identifiable source, GTH aims to show its provenance and reference period. When the result is an AI-assisted estimate, it is identified as such.",
    src_list_title: "Sources, nomenclatures and reference databases",
    sources: [
      [
        "WITS / UNCTAD TRAINS",
        "MFN and preferential tariff rates where data exists for the product and corridor analyzed. The reference year is shown.",
      ],
      ["NCM / MERCOSUR", "Nomenclature used for regional tariff classification."],
      [
        "TARIC / European Union",
        "Tariff information and reference nomenclature for operations involving the European Union.",
      ],
      ["WTO", "Reference MFN rates by tariff code, subject to its terms of use."],
    ] as [string, string][],
    src_ai_title: "AI-assisted analysis",
    src_ai_p:
      "GTH uses artificial intelligence to assist certain classification, interpretation and analysis processes. Results generated with AI are identified as indicative when they require validation.",
    src_disclaimer:
      "Final tariff determinations, regulatory requirements and other conditions applicable to an operation must be verified with the competent authorities and professionals.",

    mission_eyebrow: "WHY WE EXIST",
    mission_h2: "Our mission",
    mission_lead: "Make the knowledge needed to explore international trade more accessible.",
    mission_p1:
      "Global Tariff Hub was created to turn complex, scattered knowledge into a clearer path for those who need to evaluate an international operation.",
    mission_p2:
      "Especially entrepreneurs and SMEs who identify a product or an opportunity but still need to understand what it takes to turn it into a foreign trade operation.",

    vision_h2: "Our vision",
    vision_p:
      "We imagine a world where more companies can explore international opportunities without the initial complexity of foreign trade being a barrier to getting started.",

    lib_eyebrow: "LIBRARY",
    lib_h2: "GTH Digital Library",
    lib_p: "Knowledge to understand, explore and evaluate international trade operations.",
    lib_cta: "Go to the Library (in Spanish) →",

    final_eyebrow_open: "EARLY ACCESS",
    final_eyebrow_closed: "UPCOMING LAUNCH",
    final_h2: "Explore Global Tariff Hub",
    final_p_open: "During this early opening you can create your account and use 3 free queries across any of the modules.",
    final_p_closed:
      "Global Tariff Hub is being prepared for launch. Learn how it works and sign up to get updates.",
    final_btn_open: "Create account and explore →",
    final_btn_closed: "Get launch updates →",
    final_micro_open: "3 free queries · No credit card",
    final_micro_closed: "We'll let you know when the platform opens",

    closing_a: "Our mission is not to calculate tariffs.",
    closing_b: "Our mission is to reduce the uncertainty of international trade.",

    footer_links: [
      ["/privacy", "Privacy"],
      ["/terms", "Terms"],
      ["/legal", "Legal Notice"],
      ["/biblioteca", "Library (in Spanish)"],
    ] as [string, string][],
    footer_copy: `© ${new Date().getFullYear()} Global Tariff Hub. All rights reserved.`,
    footer_disclaimer:
      "GTH provides support tools for international trade analysis. Final tariff classification and regulatory requirements must be verified by competent professionals. AI-generated results are indicative and do not constitute legal, tax or customs advice.",
  },
};

export default function HomeContent({ lang = "es" }: { lang?: Lang }) {
  const t = T[lang];
  const open = PUBLIC_ACCESS_MODE;
  // Las pantallas de cuenta y /modulos toman el idioma de ?lang=en
  const loc = (href: string) => (lang === "en" ? `${href}?lang=en` : href);

  return (
    <div className="gth-home" lang={lang}>
      <PageLang lang={lang} remember />
      <style>{CSS}</style>

      {/* ── Header ─────────────────────────────── */}
      <header className="gth-nav">
        <Link href={lang === "es" ? "/" : "/en"} className="gth-logo">
          <span className="gth-logo-mark">GTH</span>
          <span>
            <span className="gth-logo-name">Global Tariff Hub</span>
            <span className="gth-logo-tag">{t.nav_tagline}</span>
          </span>
        </Link>

        <nav className="gth-nav-links" aria-label={lang === "es" ? "Navegación principal" : "Main navigation"}>
          {t.nav.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>

        <details className="gth-menu">
          <summary>{lang === "es" ? "Menú" : "Menu"}</summary>
          <nav aria-label={lang === "es" ? "Menú" : "Menu"}>
            {t.nav.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            <Link href={loc("/login")} className="gth-menu-login">{t.nav_login}</Link>
          </nav>
        </details>

        <div className="gth-nav-actions">
          <div className="gth-lang">
            <Link href="/" aria-current={lang === "es" ? "page" : undefined} className={lang === "es" ? "on" : ""}>ES</Link>
            <Link href="/en" aria-current={lang === "en" ? "page" : undefined} className={lang === "en" ? "on" : ""}>EN</Link>
          </div>
          <AccountNav login={t.nav_login} cta={t.nav_cta} panel={t.nav_panel}  loginHref={loc("/login")} registerHref={loc("/register")} />
        </div>
      </header>

      <main>
        {/* ── Hero ────────────────────────────── */}
        <section className="gth-hero">
          <div className="gth-hero-bg" aria-hidden="true">
            <img src="/hero-globe.png" alt="" width={1100} height={628} loading="eager" />
            <svg viewBox="0 0 1100 628" className="gth-routes">
              <path className="gth-route" d="M455 250 Q650 40 905 175" />
              <path className="gth-route gold" d="M590 160 Q800 20 1025 262" />
              <path className="gth-route" d="M520 270 Q720 330 865 232" />
              <circle r="5"><animateMotion dur="7s" repeatCount="indefinite" path="M455 250 Q650 40 905 175" /></circle>
              <circle r="5" className="gold"><animateMotion dur="9s" repeatCount="indefinite" path="M590 160 Q800 20 1025 262" /></circle>
              <circle r="4"><animateMotion dur="6s" repeatCount="indefinite" path="M520 270 Q720 330 865 232" /></circle>
            </svg>
          </div>
          <div className="gth-hero-text">
            <p className="gth-hero-tag">{open ? t.hero_eyebrow_open : t.hero_eyebrow_closed}</p>
            <h1 className="gth-h1">{t.h1}</h1>
            <p className="gth-hero-sub">{open ? t.hero_sub : t.hero_support_closed}</p>
            <div className="gth-hero-ctas">
              <Link href={loc("/register")} className="gth-btn gth-btn-gold gth-btn-lg">{open ? t.cta_primary_open : t.cta_primary_closed}</Link>
              <a href="#como-funciona" className="gth-btn gth-btn-ghost gth-btn-lg">{t.cta_secondary}</a>
            </div>
            <p className="gth-microcopy">{open ? t.cta_microcopy_open : t.cta_microcopy_closed}</p>
          </div>
        </section>

        {/* ── Cuatro pasos: el recorrido ──────── */}
        <section className="gth-steps" data-r aria-label={lang === "es" ? "Cómo empezar" : "How to start"}>
          <div className="gth-track" aria-hidden="true">
            <span className="gth-track-fill" />
            <svg className="gth-ship" viewBox="0 0 64 40"><path d="M6 26h52l-7 11H14z" fill="#fff" /><path d="M14 14h11v11H14z" fill="#E3B341" /><path d="M27 14h11v11H27zM20 3h11v10H20z" fill="#3B7BF6" /><path d="M42 9h8v16h-8z" fill="#fff" /></svg>
          </div>
          <ol>
            {t.steps.map((s, i) => (
              <li key={i} style={{ "--i": i } as React.CSSProperties}><p>{s}</p></li>
            ))}
          </ol>
          <HomeMotion
            pause={lang === "es" ? "Pausar movimiento" : "Pause motion"}
            play={lang === "es" ? "Activar movimiento" : "Play motion"}
          />
        </section>

        {/* ── Why ─────────────────────────────── */}
        <section className="gth-section gth-white">
          <div className="gth-wide gth-split">
            <h2 className="gth-big" data-r>{t.why_h2}</h2>
            <div data-r>
              {open && <p>{t.hero_support}</p>}
              <p>{t.why_p2}</p>
              <p className="gth-why-key">{t.why_p3}</p>
            </div>
          </div>
        </section>

        {/* ── Cómo funciona / 7 preguntas ─────── */}
        <section id="como-funciona" className="gth-section gth-sky">
          <div className="gth-wide gth-split gth-split-q">
            <div className="gth-sticky" data-r>
              <h2>{t.how_h2}</h2>
              <p>{t.how_intro}</p>
              <p className="gth-note">{t.how_disclaimer}</p>
            </div>
            <div className="gth-qs" data-r>
              {t.questions.map(([q, a], i) => (
                <details key={i} name="gth-preguntas" open={i === 0}>
                  <summary><h3>{q}</h3></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Empezá por un producto ──────────── */}
        <section className="gth-section gth-blue">
          <div className="gth-wide" data-r>
            <h2 className="gth-big">{t.product_h2}</h2>
            <p>{t.product_p}</p>
          </div>
        </section>

        {/* ── Módulos ─────────────────────────── */}
        <section id="modulos" className="gth-section gth-white">
          <div className="gth-wide">
            <h2>{t.mod_h2}</h2>
            <p className="gth-lead">{t.mod_sub}</p>

            <div className="gth-modgrid">
              {t.modules.map((m, i) => (
                <Link key={m.href} href={loc(m.href)} className={`gth-modcard gth-mod-${i + 1}`} data-r>
                  <ModuleArt n={i} />
                  <div>
                    <h3>{m.question}</h3>
                    <p className="gth-mod-name">{m.name}</p>
                    <p className="gth-mod-copy">{m.copy}</p>
                    <span className="gth-mod-open">{t.mod_open}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="gth-center">
              <Link href={loc("/modulos")} className="gth-btn gth-btn-blue gth-btn-lg">{t.mod_cta}</Link>
            </div>
          </div>
        </section>

        {/* ── Para quién ──────────────────────── */}
        <section id="para-quien" className="gth-section gth-dark">
          <div className="gth-wide">
            <h2 className="gth-big" data-r>{t.aud_h2}</h2>
            <div className="gth-aud-primary" data-r>
              {t.aud_primary.map(([label, desc]) => (
                <div key={label}><h3>{label}</h3><p>{desc}</p></div>
              ))}
            </div>
            <div className="gth-aud-secondary" data-r>
              <h3>{t.aud_secondary_title}</h3>
              <dl>
                {t.aud_secondary.map(([label, desc]) => (
                  <div key={label}><dt>{label}</dt><dd>{desc}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ── Datos, fuentes y metodología ────── */}
        <section id="fuentes" className="gth-section gth-sky">
          <div className="gth-wide">
            <div className="gth-split" data-r>
              <h2>{t.src_h2}</h2>
              <div><p>{t.src_p1}</p><p>{t.src_p2}</p></div>
            </div>
            <dl className="gth-sources" data-r>
              {t.sources.map(([name, desc]) => (
                <div key={name}><dt>{name}</dt><dd>{desc}</dd></div>
              ))}
              <div className="ai"><dt>{t.src_ai_title}</dt><dd>{t.src_ai_p}</dd></div>
            </dl>
            <p className="gth-note">{t.src_disclaimer}</p>
          </div>
        </section>

        {/* ── Misión y visión ─────────────────── */}
        <section id="mision" className="gth-section gth-dark">
          <div className="gth-wide gth-split">
            <div data-r>
              <h2>{t.mission_h2}</h2>
              <p className="gth-mission-lead">{t.mission_lead}</p>
              <p>{t.mission_p1}</p>
              <p>{t.mission_p2}</p>
            </div>
            <div data-r>
              <h2>{t.vision_h2}</h2>
              <p>{t.vision_p}</p>
              <p className="gth-closing">{t.closing_a} <strong>{t.closing_b}</strong></p>
            </div>
          </div>
        </section>

        {/* ── Biblioteca ──────────────────────── */}
        <section className="gth-section gth-white gth-lib">
          <div className="gth-wide gth-lib-row" data-r>
            <div><h2>{t.lib_h2}</h2><p>{t.lib_p}</p></div>
            <Link href="/biblioteca" className="gth-btn gth-btn-blue gth-btn-lg">{t.lib_cta}</Link>
          </div>
        </section>

        {/* ── CTA acceso anticipado ───────────── */}
        <section className="gth-section gth-blue gth-final">
          <div className="gth-wide" data-r>
            <h2 className="gth-big">{t.final_h2}</h2>
            <p>{open ? t.final_p_open : t.final_p_closed}</p>
            <Link href={loc("/register")} className="gth-btn gth-btn-gold gth-btn-lg">{open ? t.final_btn_open : t.final_btn_closed}</Link>
            <p className="gth-microcopy">{open ? t.final_micro_open : t.final_micro_closed}</p>
          </div>
        </section>
      </main>

      {/* ── Footer ────────────────────────────── */}
      <footer className="gth-footer">
        <div className="gth-footer-top">
          <div className="gth-logo">
            <span className="gth-logo-mark">GTH</span>
            <span>
              <span className="gth-logo-name">Global Tariff Hub</span>
              <span className="gth-logo-tag">From Product to Trade Intelligence™</span>
            </span>
          </div>
          <nav className="gth-footer-links" aria-label={lang === "es" ? "Enlaces del pie" : "Footer links"}>
            {t.footer_links.map(([href, label]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>
        </div>
        <p className="gth-footer-copy">{t.footer_copy}</p>
        <p className="gth-footer-disclaimer">{t.footer_disclaimer}</p>
      </footer>
    </div>
  );
}

/** Dibujo animado de cada módulo: escanear, comparar, sumar, proyectar. */
function ModuleArt({ n }: { n: number }) {
  return (
    <svg className="gth-art" viewBox="0 0 160 120" aria-hidden="true">
      {n === 0 && (<>
        {[18, 28, 34, 46, 54, 66, 72, 84, 96, 102, 114, 124, 132].map((x, i) => (
          <rect key={x} x={x} y="24" width={i % 3 === 0 ? 7 : 4} height="72" fill="currentColor" opacity=".85" />
        ))}
        <rect className="a-scan" x="8" y="22" width="144" height="5" rx="2.5" fill="#E3B341" />
      </>)}
      {n === 1 && (<>
        <rect x="34" y="20" width="36" height="80" rx="6" fill="currentColor" opacity=".3" />
        <rect className="a-shrink" x="90" y="20" width="36" height="80" rx="6" fill="currentColor" />
        <path d="M20 100h120" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </>)}
      {n === 2 && (<>
        {[1, 0.75, 0.5, 0.3].map((o, i) => (
          <rect key={o} className="a-stack" style={{ "--i": i } as React.CSSProperties} x="40" y={80 - i * 21} width="80" height="18" rx="4" fill="currentColor" opacity={o} />
        ))}
        <path d="M24 102h112" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </>)}
      {n === 3 && (<>
        <path d="M22 20v80h118" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity=".35" />
        <path className="a-line" pathLength="1" d="M30 88 L58 70 L84 76 L110 46 L134 28" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="a-dot" cx="134" cy="28" r="8" fill="#E3B341" />
      </>)}
    </svg>
  );
}

const CSS = `
.gth-home{background:#0B1B33;color:#fff;font-family:var(--font-inter),'Helvetica Neue',Arial,sans-serif;font-size:18px;line-height:1.65;min-height:100vh;overflow-x:clip}
:where(.gth-home) a{color:inherit;text-decoration:none}
:where(.gth-home) :is(h1,h2,h3,p,dl,dd,ol){margin:0;padding:0}
:where(.gth-home) a:focus-visible,:where(.gth-home) summary:focus-visible,.gth-pause:focus-visible{outline:3px solid #E3B341;outline-offset:3px;border-radius:6px}
.gth-home section[id]{scroll-margin-top:76px}

.gth-nav{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:14px 48px;background:rgba(11,27,51,.94);position:sticky;top:0;z-index:100;backdrop-filter:blur(14px)}
.gth-logo{display:flex;align-items:center;gap:12px}
.gth-logo-mark{width:42px;height:42px;flex-shrink:0;border-radius:11px;background:linear-gradient(135deg,#3B7BF6,#13294B);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#E3B341;border:1.5px solid #E3B341}
.gth-logo-name{display:block;font-weight:800;font-size:18px;line-height:1.15;white-space:nowrap}
.gth-logo-tag{display:block;font-size:14px;color:#E3B341}
.gth-nav-links{display:flex;gap:26px;font-size:16px;font-weight:500;white-space:nowrap}
.gth-nav-links a{padding:4px 0;background:linear-gradient(#E3B341,#E3B341) 0 100%/0 2px no-repeat;transition:background-size .25s}
.gth-nav-links a:hover{background-size:100% 2px}
.gth-menu{display:none;position:relative}
.gth-menu summary{cursor:pointer;font-weight:700;font-size:16px;padding:8px 14px;border-radius:10px;background:rgba(255,255,255,.1);list-style:none}
.gth-menu summary::-webkit-details-marker{display:none}
.gth-menu nav{position:absolute;right:0;top:calc(100% + 10px);width:230px;background:#fff;color:#0F172A;border-radius:14px;padding:10px;box-shadow:0 22px 44px -12px rgba(0,0,0,.5);display:grid}
.gth-menu nav a{padding:10px 12px;border-radius:8px;font-size:17px;font-weight:600}
.gth-menu nav a:hover{background:#EEF5FF}
.gth-menu-login{display:none}
.gth-nav-actions{display:flex;align-items:center;gap:16px}
.gth-lang{display:flex;border-radius:20px;padding:3px;background:rgba(255,255,255,.1)}
.gth-lang a{padding:4px 12px;border-radius:16px;font-size:15px;font-weight:700;color:#C6D2E6}
.gth-lang a.on{background:#2557C7;color:#fff}
.gth-link-muted{font-size:16px;white-space:nowrap}
.gth-btn{display:inline-block;border-radius:10px;font-weight:700;font-size:16px;padding:10px 18px;white-space:nowrap;transition:transform .2s,background-color .2s}
.gth-btn:hover{transform:translateY(-2px)}
.gth-btn:active{transform:none}
.gth-btn-lg{font-size:18px;padding:16px 28px}
.gth-btn-gold{background:#E3B341;color:#0B1B33}
.gth-btn-gold:hover{background:#F0CC6E}
.gth-btn-blue{background:#2557C7;color:#fff}
.gth-btn-ghost{color:#fff;box-shadow:inset 0 0 0 2px rgba(255,255,255,.45)}

.gth-hero{position:relative;overflow:hidden;min-height:min(680px,82vh);display:flex;align-items:center;background:#060E24}
.gth-hero-bg{position:absolute;right:0;top:0;height:100%;aspect-ratio:1100/628;-webkit-mask-image:linear-gradient(90deg,transparent 4%,#000 42%);mask-image:linear-gradient(90deg,transparent 4%,#000 42%)}
.gth-hero-bg img,.gth-routes{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gth-route{fill:none;stroke:#7FB0FF;stroke-width:2;stroke-dasharray:5 9;opacity:.75}
.gth-route.gold{stroke:#E3B341}
.gth-routes circle{fill:#fff;filter:drop-shadow(0 0 8px #7FB0FF)}
.gth-routes circle.gold{filter:drop-shadow(0 0 8px #E3B341)}
.gth-hero-text{position:relative;width:100%;max-width:1240px;margin:0 auto;padding:64px 48px}
.gth-hero-text>*{max-width:620px}
.gth-hero-tag{color:#E3B341;font-weight:700;font-size:16px;margin-bottom:18px}
.gth-h1{font-size:clamp(36px,4.6vw,60px);font-weight:800;line-height:1.06;letter-spacing:-.025em;text-wrap:balance;margin-bottom:22px}
.gth-hero-text .gth-hero-sub{font-size:20px;line-height:1.6;color:#E2E9F5;margin-bottom:32px;max-width:540px}
.gth-hero-ctas{display:flex;gap:14px;flex-wrap:wrap}
.gth-microcopy{font-size:16px;color:#C6D2E6;margin-top:18px}

.gth-steps{position:relative;background:#0B1B33;padding:64px 48px 48px}
.gth-steps ol{list-style:none;max-width:1144px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);gap:28px}
.gth-steps li{position:relative;padding-top:34px;font-size:19px;font-weight:600;line-height:1.4}
.gth-steps li::before{content:"";position:absolute;top:-9px;left:0;width:20px;height:20px;border-radius:50%;background:#E3B341;box-shadow:0 0 0 6px #0B1B33}
.gth-track{position:absolute;left:max(48px,calc(50% - 572px));right:max(48px,calc(50% - 572px));top:63px;height:3px;background:rgba(255,255,255,.18);border-radius:2px}
.gth-track-fill{display:block;height:100%;background:#E3B341;transform-origin:left}
.gth-ship{position:absolute;width:58px;bottom:4px;left:calc(100% - 58px)}
.gth-pause{display:block;margin:34px auto 0;background:none;border:0;color:#C6D2E6;font:inherit;font-size:15px;text-decoration:underline;text-underline-offset:4px;cursor:pointer;padding:6px 10px}

.gth-section{padding:clamp(64px,8vw,112px) 48px}
.gth-wide{max-width:1144px;margin:0 auto}
.gth-section h2{font-size:clamp(30px,3.6vw,44px);font-weight:800;line-height:1.12;letter-spacing:-.02em;text-wrap:balance;margin-bottom:22px}
.gth-section h2.gth-big{font-size:clamp(34px,4.6vw,58px);line-height:1.06}
.gth-section p{margin-bottom:18px;max-width:66ch}
.gth-white{background:#fff;color:#0F172A}
.gth-sky{background:#EEF5FF;color:#0F172A}
.gth-blue{background:#2557C7;color:#fff}
.gth-dark{background:#0B1B33;color:#E2E9F5}
.gth-dark h2,.gth-dark h3{color:#fff}
.gth-section .gth-note{font-size:16px;color:#475569}
.gth-split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,6vw,88px);align-items:start}
.gth-split-q{grid-template-columns:5fr 7fr}
.gth-why-key{font-weight:700;font-size:20px}
.gth-sticky{position:sticky;top:110px}

.gth-qs details{border-bottom:1px solid #B9CCE8}
.gth-qs summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 0}
.gth-qs summary::-webkit-details-marker{display:none}
.gth-qs summary h3{font-size:22px;font-weight:700;line-height:1.3}
.gth-qs summary::after{content:"";flex:none;width:12px;height:12px;margin-right:6px;border-right:3px solid #2557C7;border-bottom:3px solid #2557C7;transform:rotate(45deg);transition:transform .25s}
.gth-qs details[open] summary::after{transform:rotate(225deg)}
.gth-qs summary:hover h3{color:#2557C7}
.gth-qs details p{padding-bottom:8px}

.gth-modgrid{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:40px 0}
.gth-modcard{display:grid;grid-template-columns:132px 1fr;gap:26px;padding:34px 30px;border-radius:22px;background:var(--bg);color:#0F172A;transition:transform .3s,box-shadow .3s}
.gth-modcard:hover{transform:translateY(-6px);box-shadow:0 22px 44px -18px rgba(15,23,42,.35)}
.gth-mod-1{--c:#2557C7;--bg:#E4EEFF}.gth-mod-2{--c:#8A5A00;--bg:#FFF1CC}.gth-mod-3{--c:#17694A;--bg:#DDF5EA}.gth-mod-4{--c:#6236C4;--bg:#EDE6FF}
.gth-art{width:100%;color:var(--c);align-self:start}
.gth-modcard h3{font-size:24px;font-weight:800;line-height:1.2;letter-spacing:-.01em;margin-bottom:8px}
.gth-section .gth-mod-name{font-weight:700;font-size:17px;color:var(--c);margin-bottom:10px}
.gth-section .gth-mod-copy{font-size:17px;line-height:1.55;margin-bottom:14px}
.gth-mod-open{font-weight:700;color:var(--c)}
.gth-center{text-align:center}

.gth-aud-primary{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,6vw,88px);margin:44px 0 56px}
.gth-aud-primary h3{font-size:34px;font-weight:800;color:#E3B341;margin-bottom:8px}
.gth-aud-primary p{font-size:21px;line-height:1.5}
.gth-aud-secondary h3{font-size:22px;font-weight:700;margin-bottom:12px}
.gth-aud-secondary dl{display:grid;grid-template-columns:1fr 1fr;column-gap:clamp(32px,6vw,88px)}
.gth-aud-secondary dl div{padding:18px 0;border-top:1px solid rgba(255,255,255,.2)}
.gth-aud-secondary dt{font-weight:700;font-size:19px;color:#fff}

.gth-sources{margin:36px 0 28px}
.gth-sources div{display:grid;grid-template-columns:5fr 7fr;gap:clamp(16px,6vw,88px);padding:20px 0;border-top:1px solid #B9CCE8}
.gth-sources dt{font-weight:800;font-size:21px;line-height:1.3}
.gth-sources .ai dt{color:#6236C4}
.gth-section .gth-mission-lead{font-size:24px;font-weight:700;color:#E3B341;line-height:1.35}
.gth-section .gth-closing{font-size:24px;line-height:1.4;margin-top:40px}
.gth-closing strong{color:#fff}
.gth-lib-row{display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap}
.gth-lib-row p{margin:0}.gth-lib h2{margin-bottom:10px}
.gth-blue p{font-size:21px}
.gth-blue .gth-microcopy{font-size:17px;color:#fff;margin:18px 0 0}
.gth-final .gth-btn{margin-top:10px}

.gth-footer{padding:48px;background:#060E24}
.gth-footer>*{max-width:1144px;margin-inline:auto!important}
.gth-footer-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:24px}
.gth-footer-links{display:flex;gap:26px;flex-wrap:wrap;font-size:16px}
.gth-footer-links a:hover{text-decoration:underline}
.gth-footer-copy,.gth-footer-disclaimer{font-size:15px;color:#C6D2E6}
.gth-footer-copy{padding:28px 0 8px!important}

/* ── Movimiento: sólo si HomeMotion lo activa ── */
.gth-routes{display:none}
.gth-motion .gth-routes{display:block}
.gth-motion .gth-hero-bg{animation:gDrift 16s ease-in-out infinite alternate}
.gth-motion .gth-route{animation:gDash 1.6s linear infinite}
.gth-motion [data-r]:not(.gth-steps){opacity:0;transform:translateY(34px)}
.gth-motion [data-r].in:not(.gth-steps){opacity:1;transform:none;transition:opacity .7s ease-out,transform .7s cubic-bezier(.16,1,.3,1),box-shadow .3s}
.gth-motion .gth-modcard.in:hover{transform:translateY(-6px);transition-duration:.3s}
.gth-motion .gth-mod-2.in,.gth-motion .gth-mod-4.in{transition-delay:.12s}
.gth-motion .gth-steps:not(.in) li,.gth-motion .gth-steps:not(.in) .gth-track-fill,.gth-motion .gth-steps:not(.in) .gth-ship{opacity:0}
.gth-motion .gth-steps.in .gth-track-fill{animation:gFill 4.5s cubic-bezier(.45,0,.3,1) both}
.gth-motion .gth-steps.in .gth-ship{animation:gSail 4.5s cubic-bezier(.45,0,.3,1) both}
.gth-motion .gth-steps.in li{animation:gUp .6s ease-out calc(var(--i)*1s + .1s) both}
.gth-motion .in .a-scan{animation:gScan 2.8s ease-in-out infinite alternate}
.gth-motion .in .a-shrink{transform-origin:0 100px;animation:gShrink 4s ease-in-out infinite alternate}
.gth-motion .in .a-stack{animation:gStack 5s calc(var(--i)*.35s) ease-out infinite both}
.gth-motion .in .a-line{stroke-dasharray:1;animation:gLine 5s ease-in-out infinite}
.gth-motion .in .a-dot{animation:gDot 5s ease-in-out infinite;transform-origin:134px 28px}
.gth-motion .gth-qs details[open] p{animation:gUp .35s ease-out}
.gth-paused *,.gth-paused *::before{animation-play-state:paused!important}
.gth-paused .gth-routes circle{display:none}
@keyframes gDrift{from{transform:scale(1)}to{transform:scale(1.07) translate(-1.5%,1.5%)}}
@keyframes gDash{to{stroke-dashoffset:-14}}
@keyframes gUp{from{opacity:0;transform:translateY(16px)}}
@keyframes gFill{from{transform:scaleX(0)}}
@keyframes gSail{from{left:0}}
@keyframes gScan{to{transform:translateY(71px)}}
@keyframes gShrink{0%,25%{transform:none}75%,100%{transform:scaleY(.22)}}
@keyframes gStack{0%{opacity:0;transform:translateY(-22px)}14%,100%{transform:none}}
@keyframes gLine{0%{stroke-dashoffset:1}45%,100%{stroke-dashoffset:0}}
@keyframes gDot{0%,38%{transform:scale(0)}48%,100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.gth-pause{display:none}}

@media (max-width:1460px){.gth-nav{padding:14px 28px}.gth-nav-links{gap:20px}.gth-nav .gth-logo-tag{display:none}}
@media (max-width:1290px){
  .gth-nav-links{display:none}
  .gth-menu{display:block;margin-left:auto}
}
@media (max-width:1200px){
  .gth-hero-bg{right:-14%}
  .gth-h1{font-size:clamp(36px,4.3vw,50px)}
  .gth-hero-text>*{max-width:500px}
  .gth-hero-text .gth-hero-sub{max-width:440px}
}
@media (max-width:900px){
  .gth-hero-text,.gth-section{padding-inline:24px}
  .gth-split,.gth-split-q,.gth-modgrid{grid-template-columns:1fr}
  .gth-sticky{position:static}
  .gth-steps{padding:32px 24px}
  .gth-track{display:none}
  .gth-steps ol{grid-template-columns:1fr;gap:18px}
  .gth-steps li{padding:0 0 0 38px}
  .gth-steps li::before{top:4px}
  .gth-footer{padding:36px 24px}
}
@media (max-width:640px){
  .gth-nav{padding:10px 16px;gap:10px;flex-wrap:wrap}
  .gth-nav-actions{gap:10px;width:100%;justify-content:space-between}
  .gth-nav-actions .gth-btn{padding:9px 14px}
  .gth-lang a{padding:4px 10px}
  .gth-nav-actions .gth-link-muted{display:none}
  .gth-menu-login{display:block}
  .gth-hero-text>*,.gth-hero-text .gth-hero-sub{max-width:none}
  .gth-hero{display:block;min-height:0}
  .gth-hero-bg{position:relative;right:auto;height:auto;width:128%;margin-left:-28%;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
  .gth-hero-text{padding-block:12px 44px}
  .gth-hero-ctas .gth-btn{width:100%;text-align:center}
  .gth-modcard{grid-template-columns:1fr;padding:26px 22px}
  .gth-art{width:120px}
  .gth-aud-primary,.gth-aud-secondary dl{grid-template-columns:1fr}
  .gth-sources div{grid-template-columns:1fr;gap:4px}
  .gth-btn-lg{white-space:normal}
}
`;
