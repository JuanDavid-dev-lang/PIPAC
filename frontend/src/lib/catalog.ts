import type { RiskLevel } from "./types";

export const TIPOS_DELITO = [
  "Robo / Hurto",
  "Acoso sexual",
  "Extorsión",
  "Homicidio / Lesiones",
  "Violencia intrafamiliar",
  "Tráfico de drogas",
  "Delito informático",
  "Amenazas",
  "Otro",
] as const;

export type Canal = {
  id: string;
  titulo: string;
  descripcion: string;
  href: string;
  contacto: string;
  tipo: "tel" | "web";
  urgente?: boolean;
};

export const CANALES_OFICIALES: Canal[] = [
  {
    id: "emergencias",
    titulo: "Línea de emergencias",
    descripcion: "Riesgo inmediato para tu vida o la de otra persona, en todo el país.",
    href: "tel:123",
    contacto: "123",
    tipo: "tel",
    urgente: true,
  },
  {
    id: "fiscalia",
    titulo: "Fiscalía General de la Nación",
    descripcion: "Denuncia telefónica desde celular. Desde fijo: 01 8000 919748.",
    href: "tel:122",
    contacto: "122",
    tipo: "tel",
  },
  {
    id: "policia",
    titulo: "Policía Nacional",
    descripcion: "Línea de atención de la Policía.",
    href: "tel:112",
    contacto: "112",
    tipo: "tel",
  },
  {
    id: "adenunciar",
    titulo: "¡A Denunciar!",
    descripcion: "Portal oficial de Policía y Fiscalía. Entrega número de radicado.",
    href: "https://adenunciar.policia.gov.co",
    contacto: "adenunciar.policia.gov.co",
    tipo: "web",
  },
  {
    id: "caivirtual",
    titulo: "CAI Virtual",
    descripcion: "Estafas digitales, suplantación de identidad y otros delitos informáticos.",
    href: "https://caivirtual.policia.gov.co",
    contacto: "caivirtual.policia.gov.co",
    tipo: "web",
  },
];

export const RECOMENDACIONES = [
  { titulo: "Ante una amenaza, no opongas resistencia", texto: "Tu integridad vale más que cualquier objeto. Memoriza rasgos y dirección de huida." },
  { titulo: "Guarda evidencia digital", texto: "Antes de denunciar un fraude, toma capturas con fecha, número y enlaces involucrados." },
  { titulo: "Retira dinero de día", texto: "Usa cajeros dentro de establecimientos concurridos y revisa que no tengan dispositivos extraños." },
  { titulo: "Reduce la exposición del celular", texto: "Evita usarlo en esquinas, paraderos y salidas de estaciones de transporte." },
  { titulo: "Denuncia aunque parezca menor", texto: "Cada reporte alimenta las estadísticas que definen dónde se patrulla." },
];

export type PuntoReferencia = {
  id: number;
  lat: number;
  lon: number;
  nombre: string;
  categoria: "Gobierno" | "Seguridad";
  ciudad: string;
  telefono: string;
  url: string;
};

/** Puntos de atención de referencia (capitales). No provienen de la API. */
export const PUNTOS_REFERENCIA: PuntoReferencia[] = [
  { id: 1, lat: 4.6097, lon: -74.0817, nombre: "Alcaldía Mayor de Bogotá", categoria: "Gobierno", ciudad: "Bogotá", telefono: "195", url: "https://bogota.gov.co" },
  { id: 2, lat: 6.2442, lon: -75.5812, nombre: "Gobernación de Antioquia", categoria: "Gobierno", ciudad: "Medellín", telefono: "123", url: "https://antioquia.gov.co" },
  { id: 3, lat: 10.391, lon: -75.4794, nombre: "Policía Metropolitana de Cartagena", categoria: "Seguridad", ciudad: "Cartagena", telefono: "123", url: "https://policia.gov.co" },
  { id: 4, lat: 3.4516, lon: -76.532, nombre: "Estación de Policía Cali Centro", categoria: "Seguridad", ciudad: "Cali", telefono: "123", url: "https://policia.gov.co" },
  { id: 5, lat: 11.0041, lon: -74.807, nombre: "Gobernación del Atlántico", categoria: "Gobierno", ciudad: "Barranquilla", telefono: "123", url: "https://atlantico.gov.co" },
  { id: 6, lat: 7.1193, lon: -73.1227, nombre: "Alcaldía de Bucaramanga", categoria: "Gobierno", ciudad: "Bucaramanga", telefono: "123", url: "https://bucaramanga.gov.co" },
  { id: 7, lat: 4.142, lon: -73.6266, nombre: "Policía Metropolitana de Villavicencio", categoria: "Seguridad", ciudad: "Villavicencio", telefono: "123", url: "https://policia.gov.co" },
  { id: 8, lat: 1.2136, lon: -77.2811, nombre: "Policía Metropolitana de Pasto", categoria: "Seguridad", ciudad: "Pasto", telefono: "123", url: "https://policia.gov.co" },
  { id: 9, lat: 8.748, lon: -75.8814, nombre: "Alcaldía de Montería", categoria: "Gobierno", ciudad: "Montería", telefono: "123", url: "https://monteria.gov.co" },
  { id: 10, lat: -4.2153, lon: -69.9406, nombre: "Departamento de Policía Amazonas", categoria: "Seguridad", ciudad: "Leticia", telefono: "123", url: "https://policia.gov.co" },
  { id: 11, lat: 5.3378, lon: -72.3959, nombre: "Gobernación de Casanare", categoria: "Gobierno", ciudad: "Yopal", telefono: "123", url: "https://casanare.gov.co" },
  { id: 12, lat: 2.4448, lon: -76.6147, nombre: "Departamento de Policía Cauca", categoria: "Seguridad", ciudad: "Popayán", telefono: "123", url: "https://policia.gov.co" },
  { id: 13, lat: 5.0689, lon: -75.5174, nombre: "Alcaldía de Manizales", categoria: "Gobierno", ciudad: "Manizales", telefono: "123", url: "https://manizales.gov.co" },
  { id: 14, lat: 4.5339, lon: -75.6811, nombre: "Gobernación del Quindío", categoria: "Gobierno", ciudad: "Armenia", telefono: "123", url: "https://quindio.gov.co" },
  { id: 15, lat: 12.5847, lon: -81.7006, nombre: "Departamento de Policía San Andrés", categoria: "Seguridad", ciudad: "San Andrés", telefono: "123", url: "https://policia.gov.co" },
];

export const RISK_STYLES: Record<RiskLevel, { label: string; text: string; bg: string; hex: string }> = {
  ALTO: { label: "Alto", text: "text-risk-high", bg: "bg-risk-high", hex: "#b8321f" },
  MEDIO: { label: "Medio", text: "text-risk-mid", bg: "bg-risk-mid", hex: "#c9821a" },
  BAJO: { label: "Bajo", text: "text-risk-low", bg: "bg-risk-low", hex: "#6d8452" },
};

export const ESTADO_LABEL: Record<string, string> = {
  RECIBIDA: "Recibida",
  EN_REVISION: "En revisión",
  CERRADA: "Cerrada",
};
