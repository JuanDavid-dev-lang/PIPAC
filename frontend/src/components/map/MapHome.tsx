"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { locatePlace } from "@/lib/gazetteer";
import type { Denuncia, Prediction, PredictionsResponse, RiskMapResponse } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { LayerControl } from "./LayerControl";
import type { FocusTarget, HeatPoint, LatLon, Layers, MappedTerritory } from "./RiskMap";
import { SelectedPoint } from "./SelectedPoint";
import { Advisor, MethodNote, Ranking, Summary } from "./SidebarSections";

const RiskMap = dynamic(() => import("./RiskMap"), {
  ssr: false,
  loading: () => <div className="grid size-full place-items-center bg-[#e4e0d6] text-sm text-ink-soft">Cargando mapa…</div>,
});

const PREDICTION_LIMIT = 100;
const GEO_TIMEOUT_MS = 10_000;
const TERRITORY_ZOOM = 10;
const EMPTY_HEAT: HeatPoint[] = [];
const EMPTY_PREDICTIONS: Prediction[] = [];

function toTerritories(predictions: Prediction[]): MappedTerritory[] {
  return predictions.flatMap((p, index) => {
    const hasOwn = typeof p.lat === "number" && typeof p.lon === "number";
    const coords = hasOwn ? { lat: p.lat as number, lon: p.lon as number } : locatePlace(p.barrio);
    if (!coords) return [];
    return [{ name: p.barrio, risk: p.risk_probability, level: p.risk_level, rank: index + 1, ...coords, isApproximate: !hasOwn }];
  });
}

export function MapHome() {
  const [layers, setLayers] = useState<Layers>({ territorios: true, heat: false, denuncias: true, puntos: false });
  const [selected, setSelected] = useState<LatLon | null>(null);
  const [focus, setFocus] = useState<FocusTarget | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [geoMessage, setGeoMessage] = useState("");

  const heat = useApi<RiskMapResponse>("/api/v1/predictions/risk-map");
  const predictions = useApi<PredictionsResponse>(`/api/v1/predictions?limit=${PREDICTION_LIMIT}`);
  const denuncias = useApi<Denuncia[]>("/api/v1/denuncias/?limit=100");

  const predictionList = predictions.state.status === "success" ? predictions.state.data.predictions : EMPTY_PREDICTIONS;
  const territories = useMemo(() => toTerritories(predictionList), [predictionList]);
  const locatable = useMemo(() => new Set(territories.map((t) => t.name)), [territories]);
  const heatPoints = heat.state.status === "success" ? heat.state.data.heatmap_data : EMPTY_HEAT;
  const denunciaList = denuncias.state.status === "success" ? denuncias.state.data : [];
  const isOffline = [heat, predictions, denuncias].every((q) => q.state.status === "error");

  const toggleLayer = (key: keyof Layers) => setLayers((current) => ({ ...current, [key]: !current[key] }));

  const showTerritory = (name: string) => {
    const territory = territories.find((t) => t.name === name);
    if (!territory) return;
    setHighlighted(name);
    setFocus({ lat: territory.lat, lon: territory.lon, zoom: TERRITORY_ZOOM });
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setGeoMessage("Tu navegador no permite obtener la ubicación.");
      return;
    }
    setGeoMessage("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = { lat: position.coords.latitude, lon: position.coords.longitude };
        setGeoMessage("");
        setSelected(point);
        setFocus({ ...point, zoom: 13 });
      },
      () => setGeoMessage("No se pudo obtener tu ubicación. Revisa el permiso del navegador."),
      { timeout: GEO_TIMEOUT_MS },
    );
  };

  return (
    <div className="flex flex-1 flex-col lg:grid lg:h-[calc(100dvh-3.25rem)] lg:grid-cols-[minmax(0,1fr)_25rem] lg:overflow-hidden">
      <div className="relative h-[62dvh] min-h-[22rem] border-b border-ink lg:order-1 lg:h-full lg:border-b-0">
        <div className="absolute inset-0 isolate z-0">
        <RiskMap
          layers={layers}
          heat={heatPoints}
          territories={territories}
          denuncias={denunciaList}
          selected={selected}
          focus={focus}
          highlighted={highlighted}
          onPick={setSelected}
          onTerritory={(t) => setHighlighted(t.name)}
        />
        </div>

        <div className="absolute right-3 top-3 z-(--z-overlay) hidden sm:block">
          <LayerControl layers={layers} onToggle={toggleLayer} />
        </div>

        <div className="absolute left-3 top-3 z-(--z-overlay) flex flex-col items-start gap-2">
          <button type="button" onClick={locateMe} className="btn btn-line h-9 min-h-0 border-ink px-3">
            Mi ubicación
          </button>
          {geoMessage && <p role="status" className="max-w-64 border border-ink bg-sheet px-3 py-2 text-xs">{geoMessage}</p>}
          {isOffline && (
            <p role="alert" className="max-w-72 border border-brand bg-sheet px-3 py-2 text-xs text-brand">
              Sin conexión con la API de PIPAC. El mapa base funciona, pero no hay datos.
            </p>
          )}
        </div>
      </div>

      <aside aria-label="Resumen y detalle" className="bg-sheet lg:order-2 lg:overflow-y-auto lg:border-l lg:border-ink">
        {selected && <SelectedPoint key={`${selected.lat},${selected.lon}`} point={selected} onClear={() => setSelected(null)} />}
        <Summary />
        <div className="border-b border-rule px-5 py-4 sm:hidden">
          <LayerControl layers={layers} onToggle={toggleLayer} />
        </div>
        <Ranking state={predictions.state} onRetry={predictions.reload} locatable={locatable} highlighted={highlighted} onSelect={showTerritory} />
        <Advisor />
        <MethodNote />
      </aside>
    </div>
  );
}
