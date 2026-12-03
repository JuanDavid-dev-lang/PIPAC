const numberFormat = new Intl.NumberFormat("es-CO");
const decimalFormat = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });
const percentFormat = new Intl.NumberFormat("es-CO", { style: "percent", maximumFractionDigits: 1 });
const relativeFormat = new Intl.RelativeTimeFormat("es-CO", { numeric: "auto" });

export const formatNumber = (value: number): string => numberFormat.format(value);
export const formatDecimal = (value: number): string => decimalFormat.format(value);
export const formatPercent = (value: number): string => percentFormat.format(value);

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/** SQLite devuelve "YYYY-MM-DD HH:MM:SS" en UTC sin zona: se interpreta explícitamente como UTC. */
export function parseApiDate(value: string): Date {
  const trimmed = value.trim();
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(trimmed);
  return new Date(hasZone ? trimmed : `${trimmed.replace(" ", "T")}Z`);
}

export function formatRelative(isoDate: string, now: Date = new Date()): string {
  const date = parseApiDate(isoDate);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relativeFormat.format(Math.round(seconds / size), unit);
  }
  return "hace un momento";
}

/** Nombre de municipio para mostrar: sin el sufijo "(CT)" (cabecera) que trae el dataset. */
export function placeName(value: string): string {
  return titleCase(value.replace(/\s*\(CT\)\s*$/i, ""));
}

const MINOR_WORDS = new Set(["de", "del", "la", "las", "los", "y", "el"]);

/** "BOGOTA D.C. (CT)" -> "Bogota D.C. (CT)". Conserva siglas cortas entre paréntesis o con puntos. */
export function titleCase(value: string): string {
  return value
    .split(/(\s+)/)
    .map((word, index) => {
      if (/^\s+$/.test(word) || /^\([A-Z]{1,3}\)$/.test(word) || /^([A-Z]\.)+$/.test(word)) return word;
      const lower = word.toLocaleLowerCase("es-CO");
      if (index > 0 && MINOR_WORDS.has(lower)) return lower;
      return lower.replace(/(^|[(/-])(\p{L})/u, (_, sep: string, letter: string) => sep + letter.toLocaleUpperCase("es-CO"));
    })
    .join("");
}
