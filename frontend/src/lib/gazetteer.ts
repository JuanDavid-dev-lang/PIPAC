/**
 * Coordenadas aproximadas de cabeceras municipales (capitales y ciudades principales).
 * Se usan para ubicar en el mapa predicciones que la API devuelve sin lat/lon.
 */
const CABECERAS: Record<string, [number, number]> = {
  BOGOTA: [4.711, -74.072],
  MEDELLIN: [6.244, -75.581],
  CALI: [3.452, -76.532],
  BARRANQUILLA: [10.964, -74.796],
  CARTAGENA: [10.391, -75.479],
  CUCUTA: [7.894, -72.508],
  BUCARAMANGA: [7.119, -73.123],
  IBAGUE: [4.438, -75.232],
  "SANTA MARTA": [11.241, -74.199],
  VILLAVICENCIO: [4.142, -73.627],
  PEREIRA: [4.813, -75.696],
  MANIZALES: [5.069, -75.517],
  PASTO: [1.214, -77.281],
  NEIVA: [2.927, -75.282],
  ARMENIA: [4.534, -75.681],
  VALLEDUPAR: [10.463, -73.253],
  MONTERIA: [8.748, -75.881],
  POPAYAN: [2.444, -76.615],
  SINCELEJO: [9.305, -75.398],
  TUNJA: [5.535, -73.368],
  RIOHACHA: [11.544, -72.907],
  FLORENCIA: [1.614, -75.606],
  QUIBDO: [5.694, -76.661],
  YOPAL: [5.338, -72.396],
  ARAUCA: [7.084, -70.759],
  MOCOA: [1.152, -76.648],
  LETICIA: [-4.215, -69.941],
  "SAN ANDRES": [12.584, -81.701],
  INIRIDA: [3.865, -67.924],
  "SAN JOSE DEL GUAVIARE": [2.57, -72.645],
  MITU: [1.198, -70.173],
  "PUERTO CARRENO": [6.189, -67.486],
  SOACHA: [4.579, -74.217],
  BELLO: [6.337, -75.558],
  ITAGUI: [6.172, -75.611],
  ENVIGADO: [6.171, -75.583],
  SOLEDAD: [10.917, -74.765],
  PALMIRA: [3.539, -76.303],
  BUENAVENTURA: [3.882, -77.031],
  TULUA: [4.084, -76.195],
  JAMUNDI: [3.261, -76.54],
  CARTAGO: [4.746, -75.912],
  FLORIDABLANCA: [7.064, -73.09],
  GIRON: [7.068, -73.169],
  PIEDECUESTA: [6.988, -73.05],
  BARRANCABERMEJA: [7.065, -73.854],
  DOSQUEBRADAS: [4.839, -75.668],
  APARTADO: [7.883, -76.626],
  RIONEGRO: [6.155, -75.374],
  FACATATIVA: [4.813, -74.354],
  ZIPAQUIRA: [5.026, -74.004],
  CHIA: [4.861, -74.06],
  FUSAGASUGA: [4.337, -74.364],
  GIRARDOT: [4.303, -74.803],
  SOGAMOSO: [5.714, -72.934],
  DUITAMA: [5.827, -73.034],
  OCANA: [8.237, -73.356],
  MAGANGUE: [9.241, -74.754],
  MAICAO: [11.378, -72.239],
  CIENAGA: [11.007, -74.247],
  TUMACO: [1.807, -78.764],
  IPIALES: [0.83, -77.644],
  LORICA: [9.236, -75.814],
};

export function normalizePlace(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\bD\.?\s?C\.?/g, "")
    .replace(/[^A-Z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function locatePlace(name: string): { lat: number; lon: number } | null {
  const coords = CABECERAS[normalizePlace(name)];
  return coords ? { lat: coords[0], lon: coords[1] } : null;
}
