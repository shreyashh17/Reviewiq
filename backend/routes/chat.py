from fastapi import APIRouter
from pydantic import BaseModel
from database import get_db_collection
from chatbot_engine import process_purchase_assistant_query

router = APIRouter(prefix="/api/chat", tags=["AI Purchase Assistant"])

class ChatRequest(BaseModel):
    message: str

@router.post("")
def chat_with_purchase_assistant(body: ChatRequest):
    q = body.message.strip()
    if not q:
        return {"response": "Please type a question about products or reviews.", "data_sources_used": []}

    col = get_db_collection("products")
    prods = col.find()
    for p in prods:
        p.pop("_id", None)

    ans = process_purchase_assistant_query(q, prods)
    return ans
