import random
from datetime import datetime, timedelta
from nlp_engine import analyze_product_reviews_aggregate, MODEL_MANAGER, preprocess_text, extract_aspect_sentiments

RAW_PRODUCTS = [
    # Smartphones (6)
    {
        "id": "prod-101",
        "name": "Apple iPhone 15 Pro",
        "category": "Smartphones",
        "brand": "Apple",
        "price": 134900,
        "image_url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
        "description": "Titanium design, A17 Pro chip, customizable Action button, and powerful 48MP camera system."
    },
    {
        "id": "prod-102",
        "name": "Samsung Galaxy S24 Ultra",
        "category": "Smartphones",
        "brand": "Samsung",
        "price": 129999,
        "image_url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80",
        "description": "Galaxy AI features, 200MP Quad Tele camera, Snapdragon 8 Gen 3, and integrated S Pen."
    },
    {
        "id": "prod-103",
        "name": "OnePlus 12",
        "category": "Smartphones",
        "brand": "OnePlus",
        "price": 64999,
        "image_url": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&auto=format&fit=crop&q=80",
        "description": "Snapdragon 8 Gen 3, 5400mAh battery with 100W SUPERVOOC charging, Hasselblad camera system."
    },
    {
        "id": "prod-104",
        "name": "Google Pixel 8 Pro",
        "category": "Smartphones",
        "brand": "Google",
        "price": 79999,
        "image_url": "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600&auto=format&fit=crop&q=80",
        "description": "Google Tensor G3 chip, AI camera photography, 120Hz Super Actua display, and 7 years of OS updates."
    },
    {
        "id": "prod-105",
        "name": "Xiaomi 14 Pro",
        "category": "Smartphones",
        "brand": "Xiaomi",
        "price": 69999,
        "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
        "description": "Leica Summilux optical lens, Snapdragon 8 Gen 3, HyperOS, and 120W HyperCharge."
    },
    {
        "id": "prod-106",
        "name": "Nothing Phone (2)",
        "category": "Smartphones",
        "brand": "Nothing",
        "price": 36999,
        "image_url": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600&auto=format&fit=crop&q=80",
        "description": "Iconic Glyph Interface 2.0, Nothing OS 2.5, Snapdragon 8+ Gen 1, and dual 50MP cameras."
    },

    # Laptops (6)
    {
        "id": "prod-201",
        "name": "Apple MacBook Air M3",
        "category": "Laptops",
        "brand": "Apple",
        "price": 114900,
        "image_url": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80",
        "description": "Supercharged by M3 chip, up to 18 hours of battery life, liquid retina display, silent fanless design."
    },
    {
        "id": "prod-202",
        "name": "Dell XPS 15",
        "category": "Laptops",
        "brand": "Dell",
        "price": 189990,
        "image_url": "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&auto=format&fit=crop&q=80",
        "description": "Intel Core i9 13th Gen, 3.5K OLED touch display, NVIDIA GeForce RTX 4060 graphics."
    },
    {
        "id": "prod-203",
        "name": "Lenovo ThinkPad X1 Carbon Gen 11",
        "category": "Laptops",
        "brand": "Lenovo",
        "price": 155000,
        "image_url": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80",
        "description": "Ultralight business laptop, Intel Evo platform, legendary keyboard, robust carbon fiber chassis."
    },
    {
        "id": "prod-204",
        "name": "Asus ROG Zephyrus G14",
        "category": "Laptops",
        "brand": "Asus",
        "price": 149990,
        "image_url": "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80",
        "description": "AMD Ryzen 9 8945HS, ROG Nebula OLED 120Hz display, RTX 4070 in a slim 14-inch aluminum body."
    },
    {
        "id": "prod-205",
        "name": "HP Spectre x360 14",
        "category": "Laptops",
        "brand": "HP",
        "price": 139999,
        "image_url": "https://images.unsplash.com/photo-1544731612-de7f96afe55f?w=600&auto=format&fit=crop&q=80",
        "description": "2-in-1 convertible laptop, Intel Core Ultra 7, 2.8K OLED touchscreen with stylus support."
    },
    {
        "id": "prod-206",
        "name": "Acer Swift Go 14",
        "category": "Laptops",
        "brand": "Acer",
        "price": 59990,
        "image_url": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80",
        "description": "Intel Core Ultra 5 processor, 14-inch OLED display, lightweight aluminum design, fast charging."
    },

    # Headphones (5)
    {
        "id": "prod-301",
        "name": "Sony WH-1000XM5",
        "category": "Headphones",
        "brand": "Sony",
        "price": 29990,
        "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
        "description": "Industry-leading noise canceling with two processors and 8 microphones, 30-hour battery."
    },
    {
        "id": "prod-302",
        "name": "Apple AirPods Pro (2nd Gen)",
        "category": "Headphones",
        "brand": "Apple",
        "price": 24900,
        "image_url": "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600&auto=format&fit=crop&q=80",
        "description": "H2 chip, Active Noise Cancellation, Adaptive Audio, Personalized Spatial Audio, MagSafe USB-C case."
    },
    {
        "id": "prod-303",
        "name": "Bose QuietComfort Ultra",
        "category": "Headphones",
        "brand": "Bose",
        "price": 35900,
        "image_url": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80",
        "description": "World-class noise cancellation, Immersive Audio, CustomTune technology, 24-hour battery."
    },
    {
        "id": "prod-304",
        "name": "Sennheiser Momentum 4",
        "category": "Headphones",
        "brand": "Sennheiser",
        "price": 27990,
        "image_url": "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80",
        "description": "60-hour battery life, audiophile-inspired 42mm transducer system, adaptive noise cancellation."
    },
    {
        "id": "prod-305",
        "name": "Samsung Galaxy Buds2 Pro",
        "category": "Headphones",
        "brand": "Samsung",
        "price": 12999,
        "image_url": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
        "description": "24-bit Hi-Fi audio, Active Noise Canceling, 360 Audio with direct multi-channel support."
    },

    # Smartwatches (4)
    {
        "id": "prod-401",
        "name": "Apple Watch Series 9",
        "category": "Smartwatches",
        "brand": "Apple",
        "price": 41900,
        "image_url": "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80",
        "description": "S9 SiP with Double Tap gesture, brighter Always-On Retina display, advanced health sensors."
    },
    {
        "id": "prod-402",
        "name": "Samsung Galaxy Watch 6",
        "category": "Smartwatches",
        "brand": "Samsung",
        "price": 26999,
        "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
        "description": "Larger display with slimmer bezel, personalized sleep coaching, ECG & blood pressure monitoring."
    },
    {
        "id": "prod-403",
        "name": "Garmin Venu 3",
        "category": "Smartwatches",
        "brand": "Garmin",
        "price": 45990,
        "image_url": "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&auto=format&fit=crop&q=80",
        "description": "GPS smartwatch with AMOLED display, 14-day battery life, wheelchair mode, advanced fitness tracking."
    },
    {
        "id": "prod-404",
        "name": "Amazfit GTR 4",
        "category": "Smartwatches",
        "brand": "Amazfit",
        "price": 16999,
        "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&auto=format&fit=crop&q=80",
        "description": "Dual-band circularly polarized GPS, 150+ sports modes, 14-day battery life, BioTracker 4.0 PPG sensor."
    }
]

# Templates for review text generation
ASPECT_SENTENCES = {
    "Smartphones": [
        ("Camera quality is exceptional and photos look stunning in night mode.", "Positive", 5),
        ("The camera lens struggles in low light and produces blurry images.", "Negative", 2),
        ("Battery drains quickly when playing heavy games like Genshin Impact.", "Negative", 2),
        ("Outstanding battery life! Lasts easily over 1.5 days on a single charge.", "Positive", 5),
        ("Performance is super fast and buttery smooth with no lag at all.", "Positive", 5),
        ("Slight heating issue during fast charging, but otherwise acceptable performance.", "Neutral", 3),
        ("The AMOLED display screen is vibrant with gorgeous color accuracy and 120Hz.", "Positive", 5),
        ("Build design feels premium in hand with sleek titanium edges.", "Positive", 5),
        ("A bit overpriced for the features offered compared to competitors.", "Neutral", 3)
    ],
    "Laptops": [
        ("The M3 processor speed is blazingly fast for video editing and coding.", "Positive", 5),
        ("Keyboard typing experience is super comfortable for long working hours.", "Positive", 5),
        ("Trackpad is smooth and responsive, speaker audio sound is loud and crisp.", "Positive", 5),
        ("Fan noise becomes loud under heavy rendering workload.", "Negative", 2),
        ("Battery backup is impressive, easily getting 14 hours of continuous work.", "Positive", 5),
        ("Screen brightness could be higher for outdoors, but display colors look nice.", "Neutral", 3),
        ("Build durability is top notch with solid aluminum metal body.", "Positive", 5),
        ("Drains battery quite fast when discrete GPU graphics are active.", "Negative", 2)
    ],
    "Headphones": [
        ("Active noise cancellation ANC is mind blowing, completely blocks plane noise.", "Positive", 5),
        ("Sound quality has deep punchy bass and crystal clear vocal treble.", "Positive", 5),
        ("Earpads feel soft and lightweight for 5 hours straight without ear fatigue.", "Positive", 5),
        ("Microphone call clarity is poor in windy outdoor environments.", "Negative", 2),
        ("Bluetooth connection drops occasionally when walking away from phone.", "Negative", 2),
        ("Battery life of 30 hours is phenomenal, fast charging saved me.", "Positive", 5),
        ("Touch controls on earcup can be overly sensitive to accidental swipes.", "Neutral", 3)
    ],
    "Smartwatches": [
        ("Heart rate and sleep tracking accuracy is spot on compared to medical sensors.", "Positive", 5),
        ("AMOLED display screen is super bright and easily readable in direct sunlight.", "Positive", 5),
        ("Battery life only lasts 1 day, requires daily night charging.", "Negative", 2),
        ("Battery lasts 12 days effortlessly on a single full charge!", "Positive", 5),
        ("Fluent touch performance and sleek aluminum watch design look great.", "Positive", 5),
        ("Step counting accuracy seems slightly erratic during treadmill workouts.", "Neutral", 3)
    ]
}

SUSPICIOUS_TEMPLATES = [
    ("GREAT PRODUCT BUY NOW BEST EVER FIVE STARS 10/10!!!!!", 5.0),
    ("Terrible quality. Complete waste of money.", 5.0), # Rating text mismatch
    ("Loved it so much! Camera quality is exceptional and photos look stunning in night mode.", 1.0), # Mismatch
    ("GREAT PRODUCT BUY NOW BEST EVER FIVE STARS 10/10!!!!!", 5.0) # Duplicate
]

def generate_sample_dataset():
    """Generate 20+ products and 500+ reviews."""
    all_products = []
    all_reviews = []
    
    review_counter = 1000
    
    for prod in RAW_PRODUCTS:
        cat = prod["category"]
        prod_id = prod["id"]
        
        # Determine review count (between 24 and 35 per product to reach 500+)
        num_reviews = random.randint(25, 32)
        prod_reviews = []
        
        template_pool = ASPECT_SENTENCES.get(cat, ASPECT_SENTENCES["Smartphones"])
        
        for i in range(num_reviews):
            review_counter += 1
            r_id = f"rev-{review_counter}"
            
            # Inject suspicious review occasionally (~5% chance)
            if random.random() < 0.06:
                text_tpl, rate_val = random.choice(SUSPICIOUS_TEMPLATES)
                rating = rate_val
                review_text = text_tpl
            else:
                # Pick 2-3 sentences
                selected_tpls = random.sample(template_pool, min(3, len(template_pool)))
                review_text = " ".join([t[0] for t in selected_tpls])
                ratings = [t[2] for t in selected_tpls]
                rating = round(sum(ratings) / len(ratings))
                rating = max(1, min(5, rating))
                
            # Random date within last 180 days
            days_ago = random.randint(1, 180)
            rev_date = (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d")
            
            is_verified = random.choice([True, True, True, False])
            
            # Preprocess review & extract aspects/sentiments
            prep = preprocess_text(review_text)
            sent_res = MODEL_MANAGER.predict_sentiment(review_text)
            aspects = extract_aspect_sentiments(review_text)
            
            rev_obj = {
                "id": r_id,
                "review_id": r_id,
                "product_id": prod_id,
                "product_name": prod["name"],
                "category": cat,
                "brand": prod["brand"],
                "price": prod["price"],
                "review_text": review_text,
                "clean_text": prep["clean_text"],
                "rating": rating,
                "sentiment": sent_res["sentiment"],
                "confidence": sent_res["confidence"],
                "aspects": aspects,
                "review_date": rev_date,
                "verified_purchase": is_verified,
                "user_name": f"Customer_{random.randint(100, 999)}"
            }
            
            prod_reviews.append(rev_obj)
            all_reviews.append(rev_obj)
            
        # Aggregate analytics for this product
        agg = analyze_product_reviews_aggregate(prod_reviews)
        
        prod_doc = {
            **prod,
            "rating": agg["rating"],
            "ai_score": agg["ai_score"],
            "total_reviews": len(prod_reviews),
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
        
        all_products.append(prod_doc)
        
    return all_products, all_reviews


def seed_database_if_empty():
    """Populate db with sample products and 500+ reviews if not already populated."""
    from database import get_db_collection
    
    prod_col = get_db_collection("products")
    rev_col = get_db_collection("reviews")
    
    existing_count = prod_col.count_documents()
    if existing_count == 0:
        print("[Seed] Generating realistic seed data with 20+ products and 500+ reviews...")
        prods, revs = generate_sample_dataset()
        
        prod_col.insert_many(prods)
        rev_col.insert_many(revs)
        
        # Train initial models on seeded dataset
        texts = [r["review_text"] for r in revs]
        labels = [r["sentiment"] for r in revs]
        metrics = MODEL_MANAGER.train_and_eval(texts, labels)
        
        # Store model metadata
        models_col = get_db_collection("models_metadata")
        models_col.delete_many({})
        for name, m_data in metrics.items():
            models_col.insert_one({"model_name": name, **m_data})
            
        print(f"[Seed] Successfully seeded {len(prods)} products and {len(revs)} reviews!")
        return len(prods), len(revs)
    # Model objects are in memory and must be restored after each restart.
    revs = rev_col.find()
    if len(revs) >= 10 and not MODEL_MANAGER.is_trained:
        MODEL_MANAGER.train_and_eval([r["review_text"] for r in revs], [r.get("sentiment", "Neutral") for r in revs])
    return existing_count, len(revs)
