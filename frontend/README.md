# PIPAC · Frontend

Interfaz web de PIPAC (Next.js 16, App Router, React 19, Tailwind CSS v4 y Leaflet).

## Ejecutar

```bash
npm ci
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev   # http://localhost:3000
```

La API (FastAPI) debe aceptar el origen del frontend. `localhost:3000` ya está permitido; para otros
dominios (por ejemplo Vercel) define `CORS_ORIGINS=https://tu-dominio.vercel.app` en el backend.

Sin datasets procesados las vistas muestran estados vacíos. Para cargarlos:
`curl -X POST http://localhost:8000/api/v1/datasets/refresh/local`.

## Rutas

| Ruta | Contenido | Endpoints |
|---|---|---|
| `/` | Mapa a pantalla completa (inicio). Círculos por municipio según el índice de riesgo, capas activables, panel con ranking, recomendaciones y nota metodológica. Clic en el mapa: reportes cercanos y botón para reportar ahí | `/predictions`, `/predictions/risk-map`, `/stats`, `/alerts`, `/models/metrics`, `/denuncias`, `/denuncias/cercanas` |
| `/denunciar` | Formulario de reporte en tres pasos con validación. Acepta `?lat=&lon=&ciudad=` | `POST /api/v1/denuncias/` |
| `/denuncias` | Reportes ciudadanos filtrables por municipio y tipo (`?ciudad=&tipo=`) | `/api/v1/denuncias/` |
| `/modelo` | Métricas de los clasificadores, matrices de confusión y advertencia de fuga de datos | `/api/v1/models/metrics` |
| `/canales` | Canales oficiales de denuncia y prevención | — |

`/mapa` redirige a `/`. Búsqueda global: `Ctrl K` o el botón «Buscar».

Las predicciones nacionales llegan sin coordenadas; `lib/gazetteer.ts` las ubica en la cabecera
municipal (capitales y ciudades principales). Los municipios que no están en ese listado aparecen
en el ranking pero no en el mapa.

## Estructura

```
src/
  app/                 rutas (cada page.tsx es delgado)
  components/
    shell/             AppShell (barra superior), búsqueda, estado de la API
    map/               MapHome (estado + panel), RiskMap (Leaflet, sin SSR), capas, secciones del panel
    denuncias/         formulario, listado, ítem de reporte, canales oficiales
    modelo/            reporte de métricas del modelo
    ui/                Panel, PageHeader, estados de carga/error/vacío
  lib/                 cliente API, hook useApi, tipos, catálogo, nomenclátor y formato
```

Tokens de diseño (colores, radios, z-index) en `src/app/globals.css` bajo `@theme`.
Estética de mapa impreso: papel y tinta, esquinas rectas, reglas en lugar de tarjetas, Archivo +
Source Serif 4 + IBM Plex Mono. El rojo (`brand`) marca la acción principal y el riesgo alto.
