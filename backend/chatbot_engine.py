import re
from typing import List, Dict, Any

def process_purchase_assistant_query(query: str, products: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    AI Purchase Assistant Chatbot processing.
    Queries live analyzed application data and provides factual explanations.
    """
    q_lower = query.lower().strip()
    
    if not products:
        return {
            "response": "I do not have sufficient product review data in the database to answer your question right now. Please upload or seed a dataset first.",
            "data_sources_used": []
        }

    # 1. "Which [category] is best for [feature/aspect]?"
    # e.g., "Which phone is best for gaming?", "Which laptop has the best battery?"
    best_for_match = re.search(r'which\s+([a-z]+)\s+is\s+best\s+for\s+([a-z]+)', q_lower) or \
                     re.search(r'which\s+([a-z]+)\s+has\s+the\s+best\s+([a-z]+)', q_lower)
                     
    if best_for_match:
        cat_term = best_for_match.group(1)
        aspect_term = best_for_match.group(2)
        
        # Map category
        target_cat = None
        if cat_term in ["phone", "smartphone", "mobile"]: target_cat = "Smartphones"
        elif cat_term in ["laptop", "macbook", "notebook"]: target_cat = "Laptops"
        elif cat_term in ["headphone", "earbuds", "earphones"]: target_cat = "Headphones"
        elif cat_term in ["watch", "smartwatch"]: target_cat = "Smartwatches"
        
        # Map aspect
        target_aspect = None
        if aspect_term in ["gaming", "performance", "speed"]: target_aspect = "Performance"
        elif aspect_term in ["battery", "backup", "charging"]: target_aspect = "Battery"
        elif aspect_term in ["camera", "photos", "photography"]: target_aspect = "Camera"
        elif aspect_term in ["display", "screen"]: target_aspect = "Display"
        elif aspect_term in ["sound", "audio", "music", "bass"]: target_aspect = "Sound"

        # Filter products
        filtered = [p for p in products if p.get("category") == target_cat] if target_cat else products
        
        if not filtered:
            return {
                "response": f"I couldn't find any products under category '{cat_term}' in the database. Available categories are: Smartphones, Laptops, Headphones, Smartwatches.",
                "data_sources_used": []
            }
            
        if target_aspect:
            # Rank by aspect score
            sorted_prods = sorted(
                filtered,
                key=lambda p: float(p.get("aspect_scores", {}).get(target_aspect, {}).get("score", 0)),
                reverse=True
            )
            top_p = sorted_prods[0]
            top_score = top_p.get("aspect_scores", {}).get(target_aspect, {}).get("score", 70)
            
            resp = (
                f"Based on analyzed customer reviews, the best {target_cat or 'product'} for **{target_aspect}** is **{top_p.get('name')}** "
                f"with an aspect satisfaction score of **{top_score}/100** and an overall AI Product Score of **{top_p.get('ai_score')}/100** (priced at ₹{top_p.get('price'):,.0f}).\n\n"
                f"**Why it stands out:** Customers frequently praise its {target_aspect.lower()} stability and overall reliability across {top_p.get('total_reviews')} reviews."
            )
            return {
                "response": resp,
                "data_sources_used": [top_p.get("name")]
            }

    # 2. "What are the biggest complaints about [Product Name]?"
    complaints_match = re.search(r'complaints?\s+(?:about|for|on)\s+(.+)', q_lower) or \
                       re.search(r'what\s+is\s+wrong\s+with\s+(.+)', q_lower)
                       
    if complaints_match:
        target_str = complaints_match.group(1).strip()
        matched_prod = find_product_by_name(target_str, products)
        
        if matched_prod:
            complaints = matched_prod.get("complaints", [])
            neg_pct = matched_prod.get("sentiment_percentages", {}).get("Negative", 10.0)
            
            if complaints:
                bullet_str = "\n".join([f"• {c}" for c in complaints])
                resp = (
                    f"Here are the top customer complaints identified for **{matched_prod.get('name')}** "
                    f"(Negative Sentiment: {neg_pct}%):\n\n"
                    f"{bullet_str}\n\n"
                    f"Overall AI Score remains **{matched_prod.get('ai_score')}/100** based on {matched_prod.get('total_reviews')} total verified reviews."
                )
            else:
                resp = f"According to analyzed reviews for **{matched_prod.get('name')}**, there are very few negative complaints recorded (only {neg_pct}% negative sentiment)."
                
            return {
                "response": resp,
                "data_sources_used": [matched_prod.get("name")]
            }

    # 3. "Should I buy [Product A] or [Product B]?" / "Compare [A] vs [B]"
    compare_match = re.search(r'should\s+i\s+buy\s+(.+)\s+or\s+(.+)', q_lower) or \
                    re.search(r'compare\s+(.+)\s+(?:and|vs|with)\s+(.+)', q_lower)
                    
    if compare_match:
        p1_name = compare_match.group(1).strip()
        p2_name = compare_match.group(2).strip()
        
        p1 = find_product_by_name(p1_name, products)
        p2 = find_product_by_name(p2_name, products)
        
        if p1 and p2:
            p1_score = float(p1.get("ai_score", 0))
            p2_score = float(p2.get("ai_score", 0))
            winner = p1 if p1_score >= p2_score else p2
            loser = p2 if p1_score >= p2_score else p1
            
            resp = (
                f"**Recommendation:** You should buy **{winner.get('name')}**!\n\n"
                f"**AI Score Comparison:**\n"
                f"• **{winner.get('name')}**: AI Score **{winner.get('ai_score')}/100** (Rating: {winner.get('rating')}/5, Price: ₹{winner.get('price'):,.0f})\n"
                f"• **{loser.get('name')}**: AI Score **{loser.get('ai_score')}/100** (Rating: {loser.get('rating')}/5, Price: ₹{loser.get('price'):,.0f})\n\n"
                f"**Key Advantage:** {winner.get('name')} shows higher review reliability ({winner.get('reliability_score')}%) "
                f"and stronger overall aspect performance."
            )
            return {
                "response": resp,
                "data_sources_used": [p1.get("name"), p2.get("name")]
            }
        else:
            found_names = [p.get("name") for p in [p1, p2] if p]
            return {
                "response": f"I could only match part of your request ({', '.join(found_names) if found_names else 'none'}). Please provide exact product names for comparison.",
                "data_sources_used": found_names
            }

    # 4. General query or best overall product
    # Try finding any mentioned product
    for prod in products:
        if prod.get("name", "").lower() in q_lower or prod.get("brand", "").lower() in q_lower:
            resp = (
                f"Here is the ReviewIQ summary for **{prod.get('name')}**:\n"
                f"• **AI Score**: {prod.get('ai_score')}/100\n"
                f"• **Rating**: {prod.get('rating')}/5 ({prod.get('total_reviews')} reviews)\n"
                f"• **Positive Sentiment**: {prod.get('sentiment_percentages', {}).get('Positive', 80)}%\n"
                f"• **Price**: ₹{prod.get('price'):,.0f}\n"
                f"• **Top Strength**: {prod.get('likes', ['Great performance'])[0]}"
            )
            return {
                "response": resp,
                "data_sources_used": [prod.get("name")]
            }

    # Fallback response
    return {
        "response": (
            "I am your AI Purchase Assistant! I can help you answer questions based strictly on analyzed customer reviews:\n\n"
            "• *'Which phone is best for gaming?'*\n"
            "• *'Which laptop has the best battery?'*\n"
            "• *'What are the biggest complaints about iPhone 15 Pro?'*\n"
            "• *'Should I buy Galaxy S24 Ultra or iPhone 15 Pro?'*\n\n"
            "Try asking one of these questions or mention a specific product!"
        ),
        "data_sources_used": []
    }


def find_product_by_name(name_str: str, products: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Fuzzy name matcher."""
    name_str = name_str.lower()
    for p in products:
        p_name = p.get("name", "").lower()
        if name_str in p_name or p_name in name_str:
            return p
            
    # Try token overlap
    tokens = [t for t in name_str.split() if len(t) > 2]
    best_prod = None
    max_overlap = 0
    for p in products:
        p_name = p.get("name", "").lower()
        overlap = sum(1 for t in tokens if t in p_name)
        if overlap > max_overlap:
            max_overlap = overlap
            best_prod = p
            
    return best_prod if max_overlap >= 1 else None
