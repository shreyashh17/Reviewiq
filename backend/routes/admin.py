from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
from database import get_db_collection, get_settings
from nlp_engine import MODEL_MANAGER, analyze_product_reviews_aggregate

router = APIRouter(prefix="/api/admin", tags=["Admin Portal"])

class ModelSelectRequest(BaseModel):
    model_name: str

class WeightConfigRequest(BaseModel):
    rating: float
    sentiment: float
    aspects: float
    reliability: float
    recency: float

@router.post("/train")
def train_sentiment_models():
    rev_col = get_db_collection("reviews")
    all_revs = rev_col.find()

    if not all_revs or len(all_revs) < 10:
        raise HTTPException(status_code=400, detail="Insufficient review data to train models (need at least 10 reviews)")

    texts = [r["review_text"] for r in all_revs]
    labels = [r.get("sentiment", "Neutral") for r in all_revs]

    metrics = MODEL_MANAGER.train_and_eval(texts, labels)

    models_col = get_db_collection("models_metadata")
    models_col.delete_many({})
    for name, m_data in metrics.items():
        models_col.insert_one({"model_name": name, **m_data})

    return {
        "status": "success",
        "trained_reviews_count": len(all_revs),
        "models_performance": metrics,
        "active_model": MODEL_MANAGER.active_model_name
    }


@router.get("/models")
def get_trained_models():
    models_col = get_db_collection("models_metadata")
    saved = models_col.find()

    if not saved or len(saved) == 0:
        # If not saved yet in DB, trigger live train
        train_sentiment_models()
        saved = models_col.find()

    for m in saved:
        m.pop("_id", None)

    return {
        "active_model": MODEL_MANAGER.active_model_name,
        "available_models": list(MODEL_MANAGER.models.keys()),
        "metrics": saved
    }


@router.post("/model-select")
def set_active_model(body: ModelSelectRequest):
    if body.model_name not in MODEL_MANAGER.models:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid model name. Available options: {list(MODEL_MANAGER.models.keys())}"
        )

    MODEL_MANAGER.active_model_name = body.model_name
    
    settings_col = get_db_collection("settings")
    settings_col.update_one({"key": "config"}, {"$set": {"active_model": body.model_name}})

    return {
        "status": "success",
        "active_model": MODEL_MANAGER.active_model_name,
        "message": f"Successfully activated '{body.model_name}' as default sentiment classifier"
    }


@router.get("/aspect-weights")
def get_aspect_scoring_weights():
    cfg = get_settings()
    return {
        "aspect_weights": cfg.get("aspect_weights"),
        "active_model": MODEL_MANAGER.active_model_name
    }


@router.post("/aspect-weights")
def update_aspect_scoring_weights(body: WeightConfigRequest):
    total = body.rating + body.sentiment + body.aspects + body.reliability + body.recency
    if abs(total - 1.0) > 0.01:
        raise HTTPException(status_code=400, detail=f"Weights must sum up to 1.0 (current sum: {round(total, 2)})")

    new_weights = {
        "rating": body.rating,
        "sentiment": body.sentiment,
        "aspects": body.aspects,
        "reliability": body.reliability,
        "recency": body.recency
    }

    settings_col = get_db_collection("settings")
    settings_col.update_one({"key": "config"}, {"$set": {"aspect_weights": new_weights}})

    # Recalculate AI Scores for all products in DB using new weights!
    prod_col = get_db_collection("products")
    rev_col = get_db_collection("reviews")

    prods = prod_col.find()
    updated_count = 0

    for p in prods:
        p_id = p["id"]
        p_revs = rev_col.find({"product_id": p_id})
        
        agg = analyze_product_reviews_aggregate(p_revs, weights=new_weights)
        
        prod_col.update_one(
            {"id": p_id},
            {"$set": {
                "ai_score": agg["ai_score"],
                "score_breakdown": agg["score_breakdown"]
            }}
        )
        updated_count += 1

    return {
        "status": "success",
        "new_weights": new_weights,
        "updated_products_count": updated_count,
        "message": "AI Product Scores recalculated across all products successfully!"
    }
