import re
from typing import List, Dict, Any

CATEGORY_MAP = {
    "smartphone": "Smartphones",
    "phone": "Smartphones",
    "mobile": "Smartphones",
    "laptop": "Laptops",
    "macbook": "Laptops",
    "notebook": "Laptops",
    "headphone": "Headphones",
    "headphones": "Headphones",
    "earbuds": "Headphones",
    "earphones": "Headphones",
    "watch": "Smartwatches",
    "smartwatch": "Smartwatches"
}

FEATURE_MAP = {
    "camera": "Camera",
    "photo": "Camera",
    "picture": "Camera",
    "battery": "Battery",
    "backup": "Battery",
    "charging": "Battery",
    "performance": "Performance",
    "fast": "Performance",
    "gaming": "Performance",
    "display": "Display",
    "screen": "Display",
    "sound": "Sound",
    "audio": "Sound",
    "bass": "Sound",
    "design": "Design",
    "durability": "Durability"
}

def parse_natural_language_query(query: str) -> Dict[str, Any]:
    """Parse natural language query into structured query params."""
    q_lower = query.lower()
    
    # Category detection
    detected_category = None
    for kw, cat in CATEGORY_MAP.items():
        if re.search(r'\b' + re.escape(kw) + r'\b', q_lower):
            detected_category = cat
            break
            
    # Budget extraction (e.g. "under 40,000", "under ₹40000", "below 50k", "< 30000", "under $500")
    budget = None
    # match "under 40000", "under 40,000", "under rs 40000", "under ₹40000", "under 50k"
    k_match = re.search(r'(?:under|below|less than|<|budget|around|max)?\s*(?:rs\.?|₹|\$)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(k|thousand)?', q_lower)
    if k_match:
        val_str = k_match.group(1).replace(',', '')
        try:
            val = float(val_str)
            if k_match.group(2):
                val *= 1000
            # Guard against extracting tiny numbers like "5" from "5g" or "top 5"
            if val > 100 or k_match.group(2) or "under" in q_lower or "below" in q_lower:
                budget = val
        except ValueError:
            pass

    # Priorities extraction
    detected_priorities = []
    for kw, feature in FEATURE_MAP.items():
        if re.search(r'\b' + re.escape(kw) + r'\b', q_lower):
            if feature not in detected_priorities:
                detected_priorities.append(feature)

    return {
        "raw_query": query,
        "category": detected_category,
        "budget": budget,
        "priorities": detected_priorities
    }


def search_and_rank_products(query: str, products: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Natural Language search and intelligent ranking."""
    parsed = parse_natural_language_query(query)
    category = parsed["category"]
    budget = parsed["budget"]
    priorities = parsed["priorities"]

    ranked_results = []
    
    for prod in products:
        relevance_score = 50.0
        reasons = []

        # 1. Category match
        prod_cat = prod.get("category", "")
        if category:
            if category.lower() == prod_cat.lower():
                relevance_score += 30.0
                reasons.append(f"Category match: {prod_cat}")
            else:
                relevance_score -= 40.0

        # 2. Budget match
        price = float(prod.get("price", 0))
        if budget:
            if price <= budget:
                relevance_score += 25.0
                reasons.append(f"Price ₹{price:,.0f} fits budget limit of ₹{budget:,.0f}")
            else:
                relevance_score -= 35.0

        # 3. Feature priorities match
        asp_scores = prod.get("aspect_scores", {})
        for prio in priorities:
            if prio in asp_scores:
                score_val = asp_scores[prio].get("score", 70.0)
                if score_val >= 80:
                    relevance_score += 15.0
                    reasons.append(f"High {prio} score ({score_val}/100)")

        # 4. Text term match in name/brand/category
        q_tokens = [t for t in query.lower().split() if len(t) > 2]
        prod_str = f"{prod.get('name', '')} {prod.get('brand', '')} {prod.get('category', '')}".lower()
        for tok in q_tokens:
            if tok in prod_str:
                relevance_score += 8.0

        # Combine with AI Product Score
        ai_score = float(prod.get("ai_score", 75.0))
        total_rank_score = (relevance_score * 0.5) + (ai_score * 0.5)
        total_rank_score = round(max(0.0, min(100.0, total_rank_score)), 1)

        if total_rank_score > 25: # filter non-relevant
            ranked_results.append({
                "product": prod,
                "relevance_score": round(relevance_score, 1),
                "ai_score": ai_score,
                "total_rank_score": total_rank_score,
                "match_reasons": reasons
            })

    # Sort descending
    ranked_results.sort(key=lambda x: x["total_rank_score"], reverse=True)

    return {
        "parsed_query": parsed,
        "results_count": len(ranked_results),
        "results": ranked_results
    }
