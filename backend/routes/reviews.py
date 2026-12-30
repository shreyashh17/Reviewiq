import io
import csv
import random
from datetime import datetime
from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from database import get_db_collection
from nlp_engine import (
    preprocess_text, MODEL_MANAGER, extract_aspect_sentiments,
    detect_suspicious_review, analyze_product_reviews_aggregate
)
from amazon_service import fetch_amazon_reviews_by_asin

router = APIRouter(prefix="/api/reviews", tags=["Reviews & Analysis"])

class SingleReviewAnalyzeRequest(BaseModel):
    review_text: str
    rating: Optional[float] = 5.0
    product_name: Optional[str] = "Sample Product"

class AmazonImportRequest(BaseModel):
    asin: str
    num_reviews: Optional[int] = 25

@router.post("/analyze")
def analyze_single_review(body: SingleReviewAnalyzeRequest):
    text = body.review_text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Review text cannot be empty")
        
    prep = preprocess_text(text)
    sent_res = MODEL_MANAGER.predict_sentiment(text)
    aspects = extract_aspect_sentiments(text)
    
    # Get all current reviews for suspicious comparison
    rev_col = get_db_collection("reviews")
    all_revs = rev_col.find(limit=200)
    suspicious_info = detect_suspicious_review(text, body.rating, all_revs)
    
    return {
        "original_text": text,
        "preprocessed_text": prep["clean_text"],
        "tokens": prep["tokens"],
        "sentiment": sent_res["sentiment"],
        "confidence": sent_res["confidence"],
        "active_model_used": MODEL_MANAGER.active_model_name,
        "aspects": aspects,
        "reliability": suspicious_info
    }

@router.post("/amazon-import")
def import_amazon_reviews_by_asin(body: AmazonImportRequest):
    if not body.asin or not body.asin.strip():
        raise HTTPException(status_code=400, detail="Amazon ASIN or product code is required")
        
    asin = body.asin.strip().upper()
    try:
        product_doc, ingested_count = fetch_amazon_reviews_by_asin(asin, max(1, min(100, body.num_reviews or 25)))
        return {
            "status": "success",
            "message": f"Successfully ingested {ingested_count} simulated Amazon catalog sample reviews for ASIN {asin}!",
            "product": product_doc,
            "ingested_count": ingested_count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch Amazon review data: {str(e)}")

@router.post("/upload")
async def upload_csv_reviews_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Uploaded file must be a CSV dataset")

    content = await file.read()
    try:
        decoded = content.decode('utf-8')
    except UnicodeDecodeError:
        decoded = content.decode('latin-1')

    reader = csv.DictReader(io.StringIO(decoded))
    rows = list(reader)

    if not rows:
        raise HTTPException(status_code=400, detail="CSV file is empty")

    rev_col = get_db_collection("reviews")
    prod_col = get_db_collection("products")

    # Map CSV fields gracefully with case-insensitive key search
    processed_reviews = []
    product_buckets = {}

    for idx, row in enumerate(rows, 1):
        def get_val(keys, default=""):
            for k in row.keys():
                if k.lower().replace(" ", "_").replace("-", "_") in keys:
                    return row[k]
            return default

        p_id = get_val(["product_id", "productid", "pid", "asin"], f"prod-{idx}")
        p_name = get_val(["product_name", "productname", "title", "name"], "Uploaded Product")
        p_cat = get_val(["category", "cat"], "Smartphones")
        p_brand = get_val(["brand"], "Generic")
        
        try:
            p_price = float(get_val(["price", "cost"], "29999"))
        except ValueError:
            p_price = 29999.0

        r_id = get_val(["review_id", "reviewid", "rid"], f"rev-up-{idx}")
        r_text = get_val(["review_text", "reviewtext", "review", "text", "body"], "")
        
        try:
            r_rating = float(get_val(["rating", "score", "stars"], "4.0"))
        except ValueError:
            r_rating = 4.0

        r_date = get_val(["review_date", "date"], datetime.now().strftime("%Y-%m-%d"))
        v_purchase = get_val(["verified_purchase", "verified"], "true").lower() in ["true", "1", "yes"]

        if not r_text.strip():
            continue

        prep = preprocess_text(r_text)
        sent_res = MODEL_MANAGER.predict_sentiment(r_text)
        aspects = extract_aspect_sentiments(r_text)

        rev_doc = {
            "id": r_id,
            "review_id": r_id,
            "product_id": p_id,
            "product_name": p_name,
            "category": p_cat,
            "brand": p_brand,
            "price": p_price,
            "review_text": r_text,
            "clean_text": prep["clean_text"],
            "rating": r_rating,
            "sentiment": sent_res["sentiment"],
            "confidence": sent_res["confidence"],
            "aspects": aspects,
            "review_date": r_date,
            "verified_purchase": v_purchase
        }

        processed_reviews.append(rev_doc)

        if p_id not in product_buckets:
            product_buckets[p_id] = {
                "id": p_id,
                "name": p_name,
                "category": p_cat,
                "brand": p_brand,
                "price": p_price,
                "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
                "description": f"Analyzed {p_name} dataset",
                "reviews": []
            }
        product_buckets[p_id]["reviews"].append(rev_doc)

    if not processed_reviews:
        raise HTTPException(status_code=400, detail="Could not extract valid review texts from CSV")

    rev_col.insert_many(processed_reviews)

    new_products = []
    for p_id, p_info in product_buckets.items():
        existing_p = prod_col.find_one({"id": p_id})
        all_p_reviews = rev_col.find({"product_id": p_id})
        
        agg = analyze_product_reviews_aggregate(all_p_reviews)
        
        prod_doc = {
            "id": p_info["id"],
            "name": p_info["name"],
            "category": p_info["category"],
            "brand": p_info["brand"],
            "price": p_info["price"],
            "image_url": p_info["image_url"],
            "description": p_info["description"],
            "rating": agg["rating"],
            "ai_score": agg["ai_score"],
            "total_reviews": len(all_p_reviews),
            "sentiment_counts": agg["sentiment_counts"],
            "sentiment_percentages": agg["sentiment_percentages"],
            "aspect_scores": agg["aspect_scores"],
            "avg_aspect_score": agg["avg_aspect_score"],
            "likes": agg["likes"],
            "complaints": agg["complaints"],
            "reliability_score": agg["reliability_score"],
            "suspicious_count": agg["suspicious_count"],
            "score_breakdown": agg["score_breakdown"]
        }

        if existing_p:
            prod_col.update_one({"id": p_id}, {"$set": prod_doc})
        else:
            prod_col.insert_one(prod_doc)
            
        new_products.append(prod_doc)

    # Retrain models
    all_db_reviews = rev_col.find()
    texts = [r["review_text"] for r in all_db_reviews]
    labels = [r["sentiment"] for r in all_db_reviews]
    metrics = MODEL_MANAGER.train_and_eval(texts, labels)

    models_col = get_db_collection("models_metadata")
    models_col.delete_many({})
    for name, m_data in metrics.items():
        models_col.insert_one({"model_name": name, **m_data})

    return {
        "status": "success",
        "uploaded_reviews_count": len(processed_reviews),
        "products_processed_count": len(new_products),
        "model_retraining_metrics": metrics
    }
