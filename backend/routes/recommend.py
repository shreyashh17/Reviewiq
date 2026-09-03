from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from database import get_db_collection
from recommendation_engine import calculate_recommendation_score, evaluate_recommendations_ndcg

router = APIRouter(prefix="/api/recommend", tags=["Personalized Recommendation"])

class RecommendationRequest(BaseModel):
    budget: Optional[float] = None
    category: Optional[str] = "All"
    usage: Optional[str] = None # gaming, photography, business, daily
    preferred_brand: Optional[str] = None
    important_features: Optional[List[str]] = [] # camera, battery, performance, display, sound, design, durability

@router.post("")
def get_personalized_recommendations(body: RecommendationRequest):
    col = get_db_collection("products")
    query = {}
    if body.category and body.category.lower() != "all":
        query["category"] = body.category

    prods = col.find(query)
    for p in prods:
        p.pop("_id", None)

    results = []
    ground_truth = {}

    for prod in prods:
        rec_info = calculate_recommendation_score(
            product=prod,
            budget=body.budget,
            category=body.category,
            preferred_brand=body.preferred_brand,
            priorities=body.important_features,
            usage=body.usage
        )

        if rec_info["match"]:
            results.append({
                "product": prod,
                "recommendation_score": rec_info["score"],
                "aspect_match_score": rec_info["aspect_match_score"],
                "budget_score": rec_info["budget_score"],
                "explanation": rec_info["explanation"],
                "reasons": rec_info["reasons"]
            })
            ground_truth[prod["id"]] = rec_info["score"]

    # Rank by recommendation score descending
    results.sort(key=lambda x: x["recommendation_score"], reverse=True)

    # Compute evaluation metrics (Precision@K, Recall@K, NDCG@K) for top 5
    top_5_ids = [r["product"]["id"] for r in results[:5]]
    eval_metrics = evaluate_recommendations_ndcg(top_5_ids, ground_truth, k=5)

    return {
        "user_preferences": body.dict(),
        "recommended_count": len(results),
        "top_recommendation": results[0] if results else None,
        "recommendations": results,
        "evaluation_metrics": eval_metrics
    }
