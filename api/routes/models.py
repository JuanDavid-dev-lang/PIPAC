from __future__ import annotations

import json
import logging
from pathlib import Path

from fastapi import APIRouter

router = APIRouter(prefix="/api/v1/models", tags=["Modelos"])

logger = logging.getLogger(__name__)

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"

MODEL_NAMES = {
    "logistic": "Regresión logística",
    "dt": "Árbol de decisión",
    "rf": "Random Forest",
    "gb": "Gradient Boosting",
    "xgb": "XGBoost",
}

PERFECT_SCORE = 1.0


def _load_metrics(model_id: str, models_dir: Path) -> dict | None:
    path = models_dir / f"{model_id}.metrics.json"
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        logger.warning("No se pudieron leer las métricas de %s", path)
        return None


def collect_metrics(models_dir: Path = MODELS_DIR) -> dict:
    models = []
    for model_id, nombre in MODEL_NAMES.items():
        metrics = _load_metrics(model_id, models_dir)
        if metrics is not None:
            models.append({"id": model_id, "nombre": nombre, **metrics})

    leakage_warning = bool(models) and all(
        model.get("f1") == PERFECT_SCORE and model.get("roc_auc") == PERFECT_SCORE for model in models
    )
    return {"models": models, "leakage_warning": leakage_warning}


@router.get("/metrics", summary="Métricas de evaluación de los clasificadores entrenados")
def get_model_metrics():
    return collect_metrics()
