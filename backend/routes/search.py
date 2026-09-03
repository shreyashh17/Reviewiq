from fastapi import APIRouter
from pydantic import BaseModel
from database import get_db_collection
from search_engine import search_and_rank_products

router = APIRouter(prefix="/api/search", tags=["Natural Language Search"])

class SearchRequest(BaseModel):
    query: str

@router.post("")
def natural_language_search(body: SearchRequest):
    q = body.query.strip()
    if not q:
        return {"results_count": 0, "results": [], "parsed_query": {}}

    col = get_db_collection("products")
    prods = col.find()
    for p in prods:
        p.pop("_id", None)

    res = search_and_rank_products(q, prods)
    return res
