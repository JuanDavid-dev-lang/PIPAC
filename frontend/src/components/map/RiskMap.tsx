"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Popup, ScaleControl, TileLayer, Tooltip, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet.heat";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import { PUNTOS_REFERENCIA, RISK_STYLES } from "@/lib/catalog";
import { formatPercent, placeName } from "@/lib/format";
import type { Denuncia, RiskLevel } from "@/lib/types";

export type LatLon = { lat: number; lon: number };
export type FocusTarget = LatLon & { zoom?: number };
export type HeatPoint = [number, number, number];

export type Layers = {
  territorios: boolean;
  heat: boolean;
  denuncias: boolean;
  puntos: boolean;
};

export type MappedTerritory = {
  name: string;
  risk: number;
  level: RiskLevel;
  rank: number;
  lat: number;
  lon: number;
  isApproximate: boolean;
};

type LeafletWithHeat = typeof L & {
  heatLayer: (points: HeatPoint[], options: Record<string, unknown>) => L.Layer;
};

const COLOMBIA_CENTER: [number, number] = [4.6, -74.1];
const LABELED_RANKS = 6;

const radiusFor = (risk: number) => 5 + Math.sqrt(risk) * 16;

const pinIcon = (className: string, label: string, size: number) =>
  L.divIcon({ className: "", html: `<span class="pin ${className}">${label}</span>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2] });

const ICONS = {
  Gobierno: pinIcon("pin-gobierno", "G", 22),
  Seguridad: pinIcon("pin-seguridad", "P", 22),
  denuncia: pinIcon("pin-denuncia", "", 14),
};

function HeatLayer({ points }: { points: HeatPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    const layer = (L as LeafletWithHeat)
      .heatLayer(points, {
        radius: 30,
        blur: 24,
        maxZoom: 11,
        minOpacity: 0.2,
        gradient: { 0.35: "#e8c98a", 0.65: "#c9821a", 1: "#b8321f" },
      })
      .addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [map, points]);
  return null;
}

function ClickCapture({ onPick }: { onPick: (point: LatLon) => void }) {
  useMapEvents({ click: (event) => onPick({ lat: event.latlng.lat, lon: event.latlng.lng }) });
  return null;
}

function FlyTo({ target }: { target: FocusTarget | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lon], target.zoom ?? Math.max(map.getZoom(), 9), { duration: 0.7 });
  }, [map, target]);
  return null;
}

type Props = {
  layers: Layers;
  heat: HeatPoint[];
  territories: MappedTerritory[];
  denuncias: Denuncia[];
  selected: LatLon | null;
  focus: FocusTarget | null;
  highlighted: string | null;
  onPick: (point: LatLon) => void;
  onTerritory: (territory: MappedTerritory) => void;
};

export default function RiskMap({ layers, heat, territories, denuncias, selected, focus, highlighted, onPick, onTerritory }: Props) {
  const geoDenuncias = denuncias.filter((d) => typeof d.lat === "number" && typeof d.lon === "number");

  return (
    <MapContainer center={COLOMBIA_CENTER} zoom={6} minZoom={5} className="size-full" zoomControl={false}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        className="map-tiles-paper"
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
      <ScaleControl position="bottomleft" imperial={false} />
      <ClickCapture onPick={onPick} />
      <FlyTo target={focus} />

      {layers.heat && <HeatLayer points={heat} />}

      {layers.territorios &&
        territories.map((t) => {
          const style = RISK_STYLES[t.level];
          const isHighlighted = highlighted === t.name;
          const radius = radiusFor(t.risk);
          return (
            <CircleMarker
              key={`${t.rank}-${t.name}`}
              center={[t.lat, t.lon]}
              radius={radius}
              bubblingMouseEvents={false}
              eventHandlers={{ click: () => onTerritory(t) }}
              pathOptions={{
                color: isHighlighted ? "#1c1b18" : style.hex,
                weight: isHighlighted ? 2.5 : 1.25,
                fillColor: style.hex,
                fillOpacity: isHighlighted ? 0.55 : 0.32,
              }}
            >
              {t.rank <= LABELED_RANKS && (
                <Tooltip permanent direction="right" offset={[radius + 2, 0]} className="map-label">
                  {placeName(t.name)}
                </Tooltip>
              )}
              <Popup>
                <p className="font-semibold">{placeName(t.name)}</p>
                <p className="mt-1 text-ink-soft">
                  Índice <span className="tabular font-mono text-ink">{formatPercent(t.risk)}</span> · riesgo {style.label.toLowerCase()} · puesto {t.rank}
                </p>
                {t.isApproximate && <p className="mt-1 text-xs text-ink-faint">Ubicación aproximada: cabecera municipal.</p>}
              </Popup>
            </CircleMarker>
          );
        })}

      {layers.puntos && (
        <MarkerClusterGroup chunkedLoading>
          {PUNTOS_REFERENCIA.map((punto) => (
            <Marker key={punto.id} position={[punto.lat, punto.lon]} icon={ICONS[punto.categoria]}>
              <Popup minWidth={220}>
                <p className="label">{punto.categoria} · {punto.ciudad}</p>
                <p className="mt-1 font-semibold">{punto.nombre}</p>
                <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  <a href={`tel:${punto.telefono}`} className="link">Llamar {punto.telefono}</a>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${punto.lat},${punto.lon}`} target="_blank" rel="noopener noreferrer" className="link">
                    Cómo llegar
                  </a>
                  <a href={punto.url} target="_blank" rel="noopener noreferrer" className="link">Sitio web</a>
                </p>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      )}

      {layers.denuncias &&
        geoDenuncias.map((d) => (
          <Marker key={d.id_denuncia} position={[d.lat as number, d.lon as number]} icon={ICONS.denuncia}>
            <Popup>
              <p className="label">Reporte ciudadano #{d.id_denuncia}</p>
              <p className="mt-1 font-semibold">{d.tipo_delito}</p>
              <p className="mt-1 line-clamp-3 text-ink-soft">{d.descripcion}</p>
            </Popup>
          </Marker>
        ))}

      {selected && (
        <CircleMarker center={[selected.lat, selected.lon]} radius={7} pathOptions={{ color: "#1c1b18", weight: 2, fillColor: "#fbfaf6", fillOpacity: 1 }} />
      )}
    </MapContainer>
  );
}
