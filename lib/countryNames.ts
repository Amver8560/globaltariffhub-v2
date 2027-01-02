// Los valores internos de país son los nombres en español (contexto entre
// módulos, fuentes, acuerdos). Esto SÓLO traduce lo que se muestra.
const EN: Record<string, string> = {
  "Brasil": "Brazil", "Perú": "Peru", "México": "Mexico", "Estados Unidos": "United States",
  "Canadá": "Canada", "España": "Spain", "Alemania": "Germany", "Francia": "France",
  "Italia": "Italy", "Japón": "Japan", "Corea del Sur": "South Korea", "Reino Unido": "United Kingdom",
  "Turquía": "Turkey", "Taiwán": "Taiwan", "Panamá": "Panama", "Otros": "Other",
};

export function countryLabel(country: string, lang: string): string {
  return lang === "en" ? EN[country] ?? country : country;
}
