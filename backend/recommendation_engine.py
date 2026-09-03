import math
from typing import List, Dict, Any

def calculate_recommendation_score(
    product: Dict[str, Any],
    budget: float = None,
    category: str = None,
    preferred_brand: str = None,
    priorities: List[str] = None,
    usage: str = None
) -> Dict[str, Any]:
    """Calculate personalized recommendation match score & explainability."""
    priorities = priorities or []
    price = float(product.get("price", 0))
    prod_category = product.get("category", "")
    prod_brand = product.get("brand", "")
    ai_score = float(product.get("ai_score", 75.0))
    rating = float(product.get("rating", 4.0))
    aspect_scores = product.get("aspect_scores", {})
    
    reasons = []
    penalty = 0.0
    boost = 0.0

    # Category matching
    if category and category.lower() != "all" and category.lower() != prod_category.lower():
        return {"score": 0.0, "match": False, "explanation": "Does not match selected category"}

    # Budget filter & score
    budget_score = 100.0
    if budget and budget > 0:
        if price > budget:
            over_pct = (price - budget) / budget
            budget_score = max(0.0, 100.0 - (over_pct * 150.0))
            penalty += 15.0
            reasons.append(f"Price exceeds budget threshold of ₹{budget:,.0f}")
        else:
            under_pct = (budget - price) / budget
            budget_score = min(100.0, 80.0 + (under_pct * 20.0))
            reasons.append(f"Fits within budget (₹{price:,.0f} vs limit ₹{budget:,.0f})")

    # Brand match
    brand_score = 70.0
    if preferred_brand and preferred_brand.strip():
        if preferred_brand.lower() in prod_brand.lower() or prod_brand.lower() in preferred_brand.lower():
            brand_score = 100.0
            boost += 10.0
            reasons.append(f"Matches preferred brand '{prod_brand}'")
        else:
            brand_score = 50.0

    # Feature Priority & Aspect Alignment
    aspect_match_score = 70.0
    priority_gains = []
    if priorities:
        matched_aspect_vals = []
        for p in priorities:
            # Map user priority to aspect key
            aspect_key = None
            p_lower = p.lower()
            if "camera" in p_lower: aspect_key = "Camera"
            elif "battery" in p_lower: aspect_key = "Battery"
            elif "performance" in p_lower or "gaming" in p_lower: aspect_key = "Performance"
            elif "display" in p_lower or "screen" in p_lower: aspect_key = "Display"
            elif "sound" in p_lower or "audio" in p_lower: aspect_key = "Sound"
            elif "design" in p_lower: aspect_key = "Design"
            elif "durability" in p_lower: aspect_key = "Durability"
            
            if aspect_key and aspect_key in aspect_scores:
                asp_val = aspect_scores[aspect_key].get("score", 70.0)
                matched_aspect_vals.append(asp_val)
                priority_gains.append(f"High {aspect_key} score ({asp_val}/100)")
                
        if matched_aspect_vals:
            aspect_match_score = sum(matched_aspect_vals) / len(matched_aspect_vals)
            reasons.extend(priority_gains)

    # Usage profile boost
    if usage:
        u_lower = usage.lower()
        if "gaming" in u_lower:
            perf = aspect_scores.get("Performance", {}).get("score", 70)
            if perf >= 85:
                boost += 8.0
                reasons.append("Top-tier gaming performance rating")
        elif "photo" in u_lower or "camera" in u_lower:
            cam = aspect_scores.get("Camera", {}).get("score", 70)
            if cam >= 85:
                boost += 8.0
                reasons.append("Superior camera optics rating")

    # Weighted final score calculation
    final_rec_score = (
        (ai_score * 0.40) +
        (aspect_match_score * 0.30) +
        (budget_score * 0.15) +
        (brand_score * 0.15) +
        boost - penalty
    )
    final_rec_score = round(max(0.0, min(100.0, final_rec_score)), 1)

    # Explainable AI Text Synthesis
    explanation = f"Recommended based on overall AI Quality Score of {ai_score}/100. "
    if reasons:
        explanation += "Key factors: " + "; ".join(reasons[:3]) + "."

    return {
        "score": final_rec_score,
        "match": True,
        "ai_score": ai_score,
        "aspect_match_score": round(aspect_match_score, 1),
        "budget_score": round(budget_score, 1),
        "reasons": reasons,
        "explanation": explanation
    }


def evaluate_recommendations_ndcg(recommended_ids: List[str], ground_truth_rel: Dict[str, float], k: int = 5) -> Dict[str, float]:
    """Calculate Precision@K, Recall@K and NDCG@K evaluation metrics for DSR paper validation."""
    top_k = recommended_ids[:k]
    if not top_k:
        return {"precision_at_k": 0.0, "recall_at_k": 0.0, "ndcg_at_k": 0.0}

    # Precision & Recall @ K
    relevant_items = [item for item, rel in ground_truth_rel.items() if rel >= 70.0]
    hits = sum(1 for item in top_k if item in relevant_items)
    
    precision_k = hits / len(top_k)
    recall_k = hits / len(relevant_items) if relevant_items else 1.0

    # Discounted Cumulative Gain (DCG@K)
    dcg = 0.0
    for i, item in enumerate(top_k):
        rel = ground_truth_rel.get(item, 50.0)
        dcg += (2**rel - 1) / math.log2(i + 2)

    # Ideal DCG (IDCG@K)
    sorted_rels = sorted(ground_truth_rel.values(), reverse=True)[:k]
    idcg = 0.0
    for i, rel in enumerate(sorted_rels):
        idcg += (2**rel - 1) / math.log2(i + 2)

    ndcg = (dcg / idcg) if idcg > 0 else 0.0

    return {
        "precision_at_k": round(precision_k, 3),
        "recall_at_k": round(recall_k, 3),
        "ndcg_at_k": round(ndcg, 3)
    }


def compare_products_detailed(products: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Compare 2 to 4 products and generate an AI decision verdict."""
    if not products:
        return {"error": "No products provided"}

    best_prod = max(products, key=lambda p: float(p.get("ai_score", 0)))
    
    # Calculate aspect comparison
    aspect_radar = []
    aspect_keys = ["Camera", "Battery", "Performance", "Display", "Design", "Durability", "Sound", "Price"]
    
    for asp in aspect_keys:
        row = {"aspect": asp}
        for p in products:
            p_name = p.get("name", "Product")
            asp_score = p.get("aspect_scores", {}).get(asp, {}).get("score", 70.0)
            row[p_name] = round(asp_score, 1)
        aspect_radar.append(row)

    # Verdict generation
    verdict = (
        f"Based on comprehensive ReviewIQ NLP analysis across {sum(p.get('total_reviews', 0) for p in products)} customer reviews, "
        f"the **{best_prod.get('name')}** emerges as the overall winner with a top AI Product Score of **{best_prod.get('ai_score')}/100**. "
        f"It delivers superior customer satisfaction in core hardware aspects while maintaining high review reliability."
    )

    return {
        "winner": best_prod,
        "aspect_radar": aspect_radar,
        "verdict": verdict,
        "product_count": len(products)
    }
