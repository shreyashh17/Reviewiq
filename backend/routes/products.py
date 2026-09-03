from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from database import get_db_collection
from recommendation_engine import compare_products_detailed

router = APIRouter(prefix="/api/products", tags=["Products"])

class CompareRequest(BaseModel):
    product_ids: List[str]

@router.get("")
def list_products(
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = "ai_score", # ai_score, rating, price_asc, price_desc, reviews
    search: Optional[str] = None
):
    col = get_db_collection("products")
    query = {}
    
    if category and category.lower() != "all":
        query["category"] = category
    if brand and brand.lower() != "all":
        query["brand"] = brand
        
    prods = col.find(query)
    
    # Filter by price & search term
    filtered = []
    for p in prods:
        # MongoDB ID clean up
        p.pop("_id", None)
        price = float(p.get("price", 0))
        if min_price and price < min_price:
            continue
        if max_price and price > max_price:
            continue
        if search:
            s_low = search.lower()
            name_low = p.get("name", "").lower()
            brand_low = p.get("brand", "").lower()
            cat_low = p.get("category", "").lower()
            if s_low not in name_low and s_low not in brand_low and s_low not in cat_low:
                continue
        filtered.append(p)
        
    # Sort
    if sort_by == "ai_score":
        filtered.sort(key=lambda x: float(x.get("ai_score", 0)), reverse=True)
    elif sort_by == "rating":
        filtered.sort(key=lambda x: float(x.get("rating", 0)), reverse=True)
    elif sort_by == "price_asc":
        filtered.sort(key=lambda x: float(x.get("price", 0)))
    elif sort_by == "price_desc":
        filtered.sort(key=lambda x: float(x.get("price", 0)), reverse=True)
    elif sort_by == "reviews":
        filtered.sort(key=lambda x: int(x.get("total_reviews", 0)), reverse=True)

    return {"count": len(filtered), "products": filtered}


@router.get("/ranking")
def get_product_ranking(category: Optional[str] = None):
    col = get_db_collection("products")
    query = {}
    if category and category.lower() != "all":
        query["category"] = category
        
    prods = col.find(query)
    for p in prods:
        p.pop("_id", None)
        
    prods.sort(key=lambda x: float(x.get("ai_score", 0)), reverse=True)
    
    # Add rank index
    ranked = []
    for idx, p in enumerate(prods, 1):
        p["rank"] = idx
        ranked.append(p)
        
    return {"category": category or "All", "ranking": ranked}


@router.get("/{product_id}")
def get_product_by_id(product_id: str):
    col = get_db_collection("products")
    prod = col.find_one({"id": product_id})
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    prod.pop("_id", None)
    return prod


@router.get("/{product_id}/reviews")
def get_product_reviews(
    product_id: str,
    sentiment: Optional[str] = None,
    limit: int = 50,
    skip: int = 0
):
    rev_col = get_db_collection("reviews")
    query = {"product_id": product_id}
    if sentiment and sentiment.lower() != "all":
        query["sentiment"] = sentiment.capitalize()
        
    revs = rev_col.find(query)
    for r in revs:
        r.pop("_id", None)
        
    total = len(revs)
    paginated = revs[skip:skip+limit]
    return {"total": total, "reviews": paginated}


@router.get("/{product_id}/sentiment")
def get_product_sentiment_breakdown(product_id: str):
    prod = get_product_by_id(product_id)
    return {
        "product_id": product_id,
        "name": prod.get("name"),
        "sentiment_counts": prod.get("sentiment_counts"),
        "sentiment_percentages": prod.get("sentiment_percentages"),
        "total_reviews": prod.get("total_reviews")
    }


@router.get("/{product_id}/aspects")
def get_product_aspect_breakdown(product_id: str):
    prod = get_product_by_id(product_id)
    return {
        "product_id": product_id,
        "name": prod.get("name"),
        "aspect_scores": prod.get("aspect_scores"),
        "avg_aspect_score": prod.get("avg_aspect_score")
    }


@router.post("/compare")
def compare_products_api(body: CompareRequest):
    if not body.product_ids or len(body.product_ids) < 2 or len(body.product_ids) > 4:
        raise HTTPException(status_code=400, detail="Please select between 2 and 4 product IDs to compare")
        
    col = get_db_collection("products")
    prods = []
    for pid in body.product_ids:
        p = col.find_one({"id": pid})
        if p:
            p.pop("_id", None)
            prods.append(p)
            
    if not prods:
        raise HTTPException(status_code=404, detail="No matching products found for comparison")

    comparison_res = compare_products_detailed(prods)
    return {"products": prods, **comparison_res}
