export type RiskLevel = "ALTO" | "MEDIO" | "BAJO";

export type Prediction = {
  barrio: string;
  risk_probability: number;
  risk_level: RiskLevel;
  lat?: number;
  lon?: number;
};

export type PredictionsResponse = {
  city: string;
  predictions: Prediction[];
  model_version?: string;
  source_file?: string | null;
  warning?: string;
};

export type StatsResponse = {
  city: string;
  kpis: {
    delitos_totales: number;
    tasa_por_1000: number;
    hotspots_activos: number;
    riesgo_promedio: number;
  };
};

export type AdvisorAlertsResponse = {
  city: string;
  alerts: string[];
};

export type TrendResponse = {
  city: string;
  trend_data: Array<{ time: string; predicted_crimes: number }>;
};

export type RiskMapResponse = {
  heatmap_data: Array<[number, number, number]>;
  model_version?: string;
};

export type DenunciaEstado = "RECIBIDA" | "EN_REVISION" | "CERRADA" | string;

export type Denuncia = {
  id_denuncia: number;
  tipo_delito: string;
  descripcion: string;
  ciudad: string;
  departamento?: string | null;
  barrio?: string | null;
  lat?: number | null;
  lon?: number | null;
  es_anonima?: boolean;
  estado: DenunciaEstado;
  created_at: string;
  distancia_km?: number;
};

export type DenunciaCreate = {
  tipo_delito: string;
  descripcion: string;
  ciudad: string;
  departamento: string | null;
  barrio: string | null;
  lat: number | null;
  lon: number | null;
  es_anonima: boolean;
  nombre_denunciante: string | null;
  contacto: string | null;
};

export type SearchResult = {
  id: string;
  tipo: string;
  titulo: string;
  subtitulo: string;
  categoria: string;
  municipio?: string;
  departamento?: string;
};

export type SearchResponse = {
  resultados: SearchResult[];
  total: number;
  query: string;
};

export type ModelMetrics = {
  id: string;
  nombre: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number;
  confusion_matrix: { tn: number; fp: number; fn: number; tp: number };
};

export type ModelMetricsResponse = {
  models: ModelMetrics[];
  leakage_warning: boolean;
};
