<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=28&pause=1000&color=00D4FF&center=true&vCenter=true&width=800&lines=PIPAC+Platform;Predicci%C3%B3n+Inteligente+de+Criminalidad;IA+%2B+Datos+Abiertos+de+Colombia" alt="Typing SVG" />

<br/>

<img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
<img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white"/>
<img src="https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white"/>
<img src="https://img.shields.io/badge/XGBoost-EC1C24?style=for-the-badge"/>
<img src="https://img.shields.io/badge/PostgreSQL-PostGIS-336791?style=for-the-badge&logo=postgresql&logoColor=white"/>
<img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white"/>

<br/>

<img src="https://img.shields.io/badge/Estado-Pausado_·_lo_retoma_el_CIAI-lightgrey?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Colombia-Escala_Nacional-FCD116?style=for-the-badge"/>

<br/><br/>

### 🛡️ Plataforma Nacional Inteligente para la Predicción y Análisis de Criminalidad
*mediante Inteligencia Artificial y Datos Abiertos de Colombia* 🇨🇴

</div>

---

> [!WARNING]
> **Proyecto abandonado por su equipo original.** El desarrollo se detuvo y el repositorio queda
> congelado tal como está. El **CIAI de la Universitaria Tecnológica de Santander (UTS)** retomará
> el proyecto más adelante. Antes de usarlo, lee la sección [Estado del proyecto](#️-estado-del-proyecto):
> resume qué funciona, qué no y por dónde seguir.

---

## 📌 Tabla de Contenidos

- [⏸️ Estado del proyecto](#️-estado-del-proyecto)
- [🎯 Objetivo](#-objetivo)
- [🏗️ Arquitectura](#️-arquitectura)
- [🧠 Modelo de Machine Learning](#-modelo-de-machine-learning)
- [📊 Variables Utilizadas](#-variables-utilizadas)
- [📁 Estructura del Proyecto](#-estructura-del-proyecto)
- [🗃️ Datasets Oficiales](#️-datasets-oficiales)
- [🚀 Instalación](#-instalación-y-ejecución)
- [🖥️ Interfaz web](#️-interfaz-web)
- [🔌 API Endpoints](#-api-endpoints)
- [🐳 Docker](#-docker)
- [🧪 Tests](#-tests)
- [📊 Stack Tecnológico](#-stack-tecnológico)

---

## ⏸️ Estado del proyecto

El equipo original abandonó PIPAC y no le dará más mantenimiento. El **CIAI (UTS)** lo retomará; mientras tanto,
este es el punto exacto en el que quedó.

**Qué funciona**

- ETL local desde los CSV de `datasets/raw/` (`POST /api/v1/datasets/refresh/local`) y API FastAPI con tests en verde (`pytest tests/`).
- Interfaz web en Next.js: mapa de riesgo por municipio como pantalla principal, reportes ciudadanos, formulario de reporte, transparencia del modelo y canales oficiales (ver [Interfaz web](#️-interfaz-web)).
- Registro de reportes ciudadanos en PostgreSQL/PostGIS o, para pruebas, en SQLite (`DATABASE_URL=sqlite:///pipac.db`).

**Problemas conocidos (pendientes para quien lo retome)**

1. **Fuga de datos en el modelo.** Los cinco clasificadores marcan 1,0 en todas las métricas porque `es_riesgo_alto` se deriva de `densidad_eventos_30d`, que también es predictora. Hay que excluir esa variable o redefinir el objetivo (por ejemplo, eventos del periodo siguiente) y reentrenar. La interfaz ya muestra esta advertencia.
2. **Endpoints con datos fijos.** `/api/v1/predictions/risk-map`, `/predictions/alerts` y `/predictions/trend` devuelven valores escritos a mano, no salidas del modelo.
3. **Predicciones sin coordenadas.** El dataset nacional no trae lat/lon; el frontend ubica los municipios con un nomenclátor de cabeceras (`frontend/src/lib/gazetteer.ts`), así que la posición es aproximada y algunos municipios no aparecen en el mapa.
4. **Variables vacías a escala nacional.** `tasa_crimen_1000` y los hotspots DBSCAN salen en 0 con el dataset nacional.
5. **Despliegue.** Para que el frontend publicado consuma la API, define `CORS_ORIGINS` en el backend con el dominio del frontend.
6. El dashboard en Dash (`dashboard/`) quedó sin actualizar y no sigue el diseño de la interfaz web.

**Siguientes pasos sugeridos**

1. Corregir la fuga de datos y reentrenar; publicar métricas reales.
2. Conectar `risk-map`, `alerts` y `trend` a las salidas del modelo.
3. Agregar coordenadas municipales al ETL (por ejemplo, con el código DANE) para no depender del nomenclátor del frontend.
4. Decidir si el dashboard en Dash se mantiene o se retira.

---

## 🎯 Objetivo

Integrar **datos abiertos** y **machine learning supervisado** en una plataforma de escala nacional para predecir, analizar y visualizar patrones de criminalidad en Colombia en tiempo real, identificando zonas de alto riesgo delictivo mediante clasificación binaria y agrupamiento espacial no supervisado.

---

## 🏗️ Arquitectura

```mermaid
flowchart TD
    A[🌐 datos.gov.co · API Socrata] --> B[🔧 ETL & Feature Engineering]
    B --> C[(🗄️ PostgreSQL + PostGIS)]
    B --> D[📦 Datasets Parquet]
    D --> E[🧠 Entrenamiento de Modelos ML]
    E --> F[⚡ FastAPI REST]
    F --> G[⚛️ Frontend Next.js]
    E --> H[📍 Clustering DBSCAN - Hotspots]
    H --> F
```

**Backend:** FastAPI (Python 3.12) desplegado en AWS EC2 + Nginx como reverse proxy.
**Frontend:** Next.js 16 / React 19, desplegado en Vercel.
**Modelos:** entrenados offline con scikit-learn y XGBoost, serializados en `.joblib` y servidos vía inferencia en tiempo real desde la API.

---

## 🧠 Modelo de Machine Learning

PIPAC aborda el problema como una **tarea de clasificación binaria supervisada**: predecir si una zona/territorio es de **riesgo delictivo alto** (`es_riesgo_alto = 1`) o **no** (`es_riesgo_alto = 0`), en función de la densidad histórica de eventos delictivos.

### Variable objetivo (target)

| Variable | Tipo | Definición |
|---|---|---|
| `es_riesgo_alto` | Binaria (0/1) | Se etiqueta como riesgo alto si `densidad_eventos_30d` supera la mediana histórica de la zona |

### Algoritmos entrenados y comparados

Se entrenan y comparan **4 modelos de clasificación** sobre el mismo pipeline de preprocesamiento, seleccionando el de mejor desempeño para servir en producción:

| Modelo | Algoritmo | Librería | Hiperparámetros clave |
|---|---|---|---|
| `logistic` | Regresión Logística | scikit-learn | `max_iter=1000`, `class_weight="balanced"` |
| `dt` | Árbol de Decisión | scikit-learn | `max_depth=10`, `class_weight="balanced"` |
| `rf` | Random Forest | scikit-learn | `n_estimators=100`, `class_weight="balanced"` |
| `xgb` | XGBoost Classifier | XGBoost | `n_estimators=100`, `max_depth=5`, `learning_rate=0.05`, `subsample=0.8`, `colsample_bytree=0.8` |

Todos usan `random_state=42` para reproducibilidad y balanceo de clases (`class_weight="balanced"`) para compensar el desbalance entre zonas de riesgo alto/bajo.

### Pipeline de preprocesamiento (`ColumnTransformer`)

- **Variables numéricas:** imputación por mediana (`SimpleImputer(strategy="median")`)
- **Variables categóricas:** imputación por moda + codificación one-hot (`OneHotEncoder(handle_unknown="ignore")`)
- **División de datos:** `train_test_split` 80/20, estratificado por la variable objetivo (`stratify=y`)

### Métricas de evaluación

Cada modelo se evalúa con: `accuracy`, `precision`, `recall`, `f1-score`, `ROC-AUC` y matriz de confusión completa (TN, FP, FN, TP), almacenadas en `models/{modelo}.metrics.json`.

> ⚠️ **Nota técnica:** en el entrenamiento actual todos los modelos alcanzan métricas perfectas (1.0 en las 5 métricas). Esto es indicio de **fuga de datos (data leakage)**, ya que la variable objetivo se deriva directamente de `densidad_eventos_30d`, la cual también se usa como variable predictora. Antes de usar estas métricas como evidencia de desempeño real (por ejemplo en un sustentación o demo formal), se recomienda excluir `densidad_eventos_30d` del conjunto de variables predictoras o redefinir el target a partir de una variable independiente.

### Modelo no supervisado adicional: detección de hotspots

Además de la clasificación, se usa **DBSCAN** (`sklearn.cluster`) para agrupar geográficamente eventos delictivos y detectar zonas calientes ("hotspots"):

- `eps_km = 1.5` (radio a escala nacional) / `0.5` (escala municipal)
- `min_samples = 10`
- Artefacto serializado: `models/dbscan_hotspots.joblib`

---

## 📊 Variables Utilizadas

El modelo utiliza **11 variables predictoras** (7 categóricas + 4 numéricas), seleccionadas dinámicamente según disponibilidad en el dataset:

### Variables categóricas (7) — codificadas con One-Hot Encoding

| # | Variable | Descripción |
|---|---|---|
| 1 | `tipo_delito` | Categoría del delito reportado |
| 2 | `barrio` | Barrio o unidad territorial de menor escala |
| 3 | `comuna` | Comuna/municipio o departamento |
| 4 | `zona_tipo` | Clasificación de zona (residencial, comercial, etc.) |
| 5 | `mes` | Mes del evento (1-12) |
| 6 | `dia_semana` | Día de la semana (0-6) |
| 7 | `hora` | Hora del día del evento (0-23) |

### Variables numéricas (4) — imputadas con la mediana

| # | Variable | Descripción |
|---|---|---|
| 8 | `densidad_eventos_30d` | Suma de eventos delictivos en ventana móvil de 30 días por barrio |
| 9 | `tasa_crimen_1000` | Tasa de criminalidad por cada 1,000 habitantes |
| 10 | `poblacion_total` | Población total del territorio (cruce con datos DANE/proyección poblacional) |
| 11 | `movilidad_intensidad` | Proxy de movilidad, calculado como conteo de accidentes de tránsito por zona |

### Variables temporales adicionales generadas en el ETL (no todas usadas como predictoras directas)

`anio`, `dia`, `semana_anio`, `es_fin_de_semana` — generadas en `preprocessing/features.py::build_temporal_features` para análisis exploratorio y dashboards, aunque no todas entran al pipeline de entrenamiento actual.

---
## 📁 Estructura del Proyecto

```
PIPAC/
├── api/                    → FastAPI: endpoints REST (main.py, routes/)
├── frontend/               → Interfaz web Next.js 16 + React 19 (mapa de riesgo)
├── preprocessing/          → ETL: limpieza, features, homologación territorial
├── training/               → Entrenamiento de modelos (train.py, hotspots.py)
├── src/                    → Módulos auxiliares de pipeline e integración ML
├── models/                 → Modelos serializados (.joblib) + métricas (.json)
├── modules/latest_reports/ → Módulo de últimas denuncias nacionales
├── database/               → Esquema SQL (schema.sql)
├── datasets/                → raw/, processed/
├── notebooks/                 → Análisis exploratorio Jupyter (EDA, limpieza, modelo, reportes)
├── scripts/                    → Migración PostGIS, ETL nacional
├── tests/                        → Suite de pruebas (API, inferencia, calidad de datos, smoke)
├── config/                         → Configuración y settings (settings.py)
├── Dockerfile.api / Dockerfile.dashboard
├── docker-compose.yml
├── .env.example
├── requirements.txt
└── README.md
```

## 🗃️ Datasets Oficiales

> 📡 Todos los datos provienen del portal oficial [datos.gov.co](https://www.datos.gov.co/)

| # | Dataset | Categoría | Enlace |
|---|---|---|---|
| 1 | Información Delictiva Municipal Histórica | Seguridad | [Ver](https://www.datos.gov.co/Seguridad-y-Defensa/Informaci-n-delictiva-del-municipio-de-Bucaramanga/x46e-abhz) |
| 2 | Reporte Hurto por Modalidades — Policía Nacional | Seguridad | [Ver](https://www.datos.gov.co/Seguridad-y-Defensa/Reporte-Hurto-por-Modalidades-Polic-a-Nacional/d4fr-sbn2) |
| 3 | Accidentes de Tránsito Municipales | Transporte | [Ver](https://www.datos.gov.co/Transporte/3-Accidentes-de-Transito-ocurridos-en-el-Municipio/7cci-nqqb) |
| 4 | Proyección Población Municipal | Territorio | [Ver](https://www.datos.gov.co/Vivienda-Ciudad-y-Territorio/Datos-de-proyecci-n-de-poblaci-n-de-Bucaramanga-de/kn95-8dei) |
| 5 | Gran Encuesta Integrada de Hogares — GEIH 2026 | Socioeconómico | [Ver](https://www.datos.gov.co/dataset/Gran-Encuesta-Integrada-de-Hogares-GEIH-2026/nzxb-qax7) |
| 6 | Cartografía Urbana Catastral — Bucaramanga | GeoEspacial | [Ver](https://www.datos.gov.co/Vivienda-Ciudad-y-Territorio/23-Cartograf-a-Urbana-Catastral-en-formato-geoData/f4hz-53x5) |
| 7 | Tráfico Vehicular ANI | Transporte | [Ver](https://www.datos.gov.co/Transporte/Tr-fico-Vehicular-ANI/8yi9-t44c) |

---

## 🚀 Instalación y Ejecución

```bash
# 1. Clonar
git clone https://github.com/JuanDavid-dev-lang/PIPAC.git
cd PIPAC

# 2. Entorno virtual
python -m venv venv
source venv/bin/activate   # Linux/macOS
venv\Scripts\activate      # Windows
pip install -r requirements.txt

# 3. Variables de entorno
cp .env.example .env

# 4. Levantar API
uvicorn api.main:app --reload --host 0.0.0.0 --port 8000
# → http://127.0.0.1:8000/docs

# 5. Entrenar modelos (opcional, ya vienen pre-entrenados en /models)
python -m training.train
```

---

## 🖥️ Interfaz web

La interfaz está en `frontend/` (Next.js 16, React 19, Tailwind CSS v4, Leaflet). El mapa es la pantalla principal:

| Ruta | Contenido |
|---|---|
| `/` | Mapa de riesgo por municipio con capas, ranking de municipios, recomendaciones y nota metodológica. Clic en el mapa: reportes cercanos y botón para reportar en ese punto |
| `/denunciar` | Formulario de reporte ciudadano en tres pasos, con validación y geolocalización |
| `/denuncias` | Reportes ciudadanos filtrables por municipio y tipo |
| `/modelo` | Métricas de los clasificadores, matrices de confusión y advertencia de fuga de datos |
| `/canales` | Canales oficiales de denuncia (123, 122, 112, ¡A Denunciar!, CAI Virtual) y prevención |

```bash
cd frontend
npm ci
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev   # → http://localhost:3000
```

Más detalle en [`frontend/README.md`](frontend/README.md).

---

## 🔌 API Endpoints

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/health` | Estado del sistema |
| `GET` | `/api/v1/crimes` | Datos de criminalidad |
| `GET` | `/api/v1/predictions` | Predicciones de riesgo por territorio |
| `GET` | `/api/v1/predictions/risk-map` | Mapa de riesgo (Heatmap GeoJSON) |
| `GET` | `/api/v1/predictions/alerts` | Alertas predictivas generadas por IA |
| `GET` | `/api/v1/predictions/trend` | Proyección de tendencias por ML |
| `GET` | `/api/v1/stats` | Estadísticas agregadas |
| `GET` | `/api/v1/alerts` | Alertas activas |
| `GET` | `/api/v1/models/metrics` | Métricas de los clasificadores y aviso de fuga de datos |
| `GET` / `POST` | `/api/v1/denuncias/` | Listar y registrar reportes ciudadanos |
| `GET` | `/api/v1/denuncias/cercanas` | Reportes cercanos a una coordenada |
| `GET` | `/api/v1/buscador/` | Búsqueda de municipios y entidades |
| `POST` | `/api/v1/datasets/refresh/local` | Refrescar datasets localmente |

> 📖 Documentación interactiva en `/docs` (Swagger UI)

---

## 🐳 Docker

```bash
docker-compose up --build
```

---

## 🧪 Tests

```bash
pytest tests/ -v
```

---

## 📊 Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Lenguaje | Python 3.12 |
| API | FastAPI + Uvicorn |
| Frontend | Next.js 16, React 19, Tailwind CSS |
| ML — Clasificación | Logistic Regression, Decision Tree, Random Forest, XGBoost (scikit-learn / xgboost) |
| ML — Clustering | DBSCAN (scikit-learn) |
| Base de Datos | PostgreSQL + PostGIS |
| Datos | Pandas, PyArrow (Parquet) |
| Contenedores | Docker + Docker Compose |
| Datos Abiertos | Socrata API (datos.gov.co) |

---

<div align="center">

### 🇨🇴 Hecho con ❤️ para Colombia

⭐ **¡Dale una estrella si te sirve!** ⭐

</div>
