import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, Search, Filter, Sparkles, Zap, ShieldCheck, 
  ArrowUpRight, Check, AlertTriangle, Layers, ArrowRightLeft 
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fetchProducts, naturalLanguageSearch } from '../services/api';

export default function HomePage({ onSelectProduct, onCompareToggle, comparedIds, onNavigate }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('ai_score');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNlSearch, setIsNlSearch] = useState(false);
  const [parsedNlQuery, setParsedNlQuery] = useState(null);

  const categories = ['All', 'Smartphones', 'Laptops', 'Headphones', 'Smartwatches'];

  useEffect(() => {
    loadProducts();
  }, [category, sortBy]);

  const loadProducts = async () => {
    setLoading(true);
    setIsNlSearch(false);
    setParsedNlQuery(null);
    try {
      const res = await fetchProducts({ category, sort_by: sortBy });
      setProducts(res.data.products || []);
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNlSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      loadProducts();
      return;
    }

    setLoading(true);
    try {
      const res = await naturalLanguageSearch(searchQuery);
      const data = res.data;
      const resultProds = (data.results || []).map((r) => r.product);
      setProducts(resultProds);
      setIsNlSearch(true);
      setParsedNlQuery(data.parsed_query);
    } catch (err) {
      console.error("NL Search error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-16 pb-20">
      
      {/* Asymmetric Hero Section */}
      <section className="relative pt-4 pb-8">
        
        {/* Background Grid Lines & Hand Annotation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Headline & Statement */}
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#121216] border border-[#C7FF3D]/40 rounded font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest">
              <span>[CHAPTER 01 // DECODED REVIEWS]</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl xl:text-7xl font-extrabold text-[#F5F2EA] leading-[0.95] tracking-tight">
              1,000 REVIEWS. <br />
              <span className="hand-annotation text-[#C7FF3D]">ONE CLEAR DECISION.</span>
            </h1>

            <p className="text-sm md:text-base text-[#8B8B93] max-w-xl leading-relaxed font-sans">
              ReviewIQ converts chaotic customer review noise into granular sentiment analysis, aspect satisfaction scores, and verified product rankings.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('recommend')}
                className="btn-lime px-6 py-3.5 rounded text-xs font-mono font-bold tracking-wider flex items-center gap-2 shadow-lg"
              >
                <span>FIND MY PRODUCT</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('explore-catalog');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-outline px-6 py-3.5 rounded text-xs font-mono font-bold tracking-wider"
              >
                EXPLORE RANKINGS ↓
              </button>
            </div>

            {/* Quick Query Input */}
            <form onSubmit={handleNlSearch} className="pt-4 max-w-xl">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask query: e.g. Best smartphone under ₹40,000 with camera..."
                  className="w-full py-3 pl-10 pr-28 bg-[#121216] border border-[#25252B] focus:border-[#C7FF3D] text-xs font-mono text-[#F5F2EA] placeholder-[#8B8B93] rounded"
                />
                <Search className="absolute left-3 w-4 h-4 text-[#8B8B93]" />
                <button
                  type="submit"
                  className="absolute right-1.5 px-3 py-1.5 bg-[#C7FF3D] text-[#0B0B0D] font-mono text-[10px] font-bold uppercase rounded"
                >
                  DECODE
                </button>
              </div>
            </form>
          </div>

          {/* Floating Review Snippet Fragments (Asymmetric Composition) */}
          <div className="lg:col-span-4 relative space-y-4 pt-4 lg:pt-0">
            
            {/* Hand annotation SVG arrow */}
            <div className="hidden lg:block absolute -top-8 -left-12 font-mono text-[11px] text-[#C7FF3D] rotate-[-8deg] pointer-events-none">
              <span>← RAW UNSTRUCTURED NOISE</span>
            </div>

            <div className="editorial-card p-4 rounded text-xs space-y-2 border-l-4 border-l-[#FF5C5C] rotate-1 shadow-xl">
              <div className="flex justify-between font-mono text-[9px] text-[#8B8B93] uppercase">
                <span>[RAW FEEDBACK #402]</span>
                <span className="text-[#FF5C5C]">NEGATIVE SENTIMENT</span>
              </div>
              <p className="text-[#F5F2EA] italic text-[11px]">
                "Battery drains fast during gaming and screen gets super hot after 20 mins..."
              </p>
              <div className="font-mono text-[9px] text-[#8B8B93] flex justify-between border-t border-[#25252B] pt-1">
                <span>BATTERY ASPECT: <strong className="text-[#FF5C5C]">32/100</strong></span>
                <span>FLAGGED</span>
              </div>
            </div>

            <div className="editorial-card p-4 rounded text-xs space-y-2 border-l-4 border-l-[#C7FF3D] -rotate-1 shadow-xl">
              <div className="flex justify-between font-mono text-[9px] text-[#8B8B93] uppercase">
                <span>[DECODED INTEL #109]</span>
                <span className="text-[#C7FF3D]">POSITIVE SENTIMENT</span>
              </div>
              <p className="text-[#F5F2EA] italic text-[11px]">
                "Camera portrait mode sharpness is unbelievable, low-light photography is clear..."
              </p>
              <div className="font-mono text-[9px] text-[#8B8B93] flex justify-between border-t border-[#25252B] pt-1">
                <span>CAMERA ASPECT: <strong className="text-[#C7FF3D]">94/100</strong></span>
                <span>VERIFIED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial "Review Intelligence" Transition Section */}
      <section className="border-y border-[#25252B] py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div>
            <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block mb-1">
              [THE ARCHITECTURE]
            </span>
            <h2 className="font-display text-2xl md:text-4xl font-bold text-[#F5F2EA]">
              HOW REVIEWIQ DECODES REVIEWS
            </h2>
          </div>
          <p className="text-xs text-[#8B8B93] max-w-md font-mono">
            Every customer opinion passes through 5 sentiment classifiers, aspect term extraction, and reliability validation to prevent fake rating manipulation.
          </p>
        </div>

        {/* 3 Step Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="editorial-card p-6 rounded space-y-3">
            <span className="font-mono text-3xl font-black text-[#C7FF3D]">01 //</span>
            <h3 className="font-display font-bold text-lg text-[#F5F2EA]">NLP Preprocessing & Negation</h3>
            <p className="text-xs text-[#8B8B93] leading-relaxed">
              Standardizes raw text, translates emojis, lemmatizes terms, and locks negated phrases like <code className="text-[#C7FF3D]">NOT_good</code> to preserve truth context.
            </p>
          </div>

          <div className="editorial-card p-6 rounded space-y-3">
            <span className="font-mono text-3xl font-black text-[#4CC9F0]">02 //</span>
            <h3 className="font-display font-bold text-lg text-[#F5F2EA]">Aspect Sentiment Extraction (ABSA)</h3>
            <p className="text-xs text-[#8B8B93] leading-relaxed">
              Separates product dimensions (Camera, Battery, Gaming, Build) to score hardware traits independently instead of relying on generic star averages.
            </p>
          </div>

          <div className="editorial-card p-6 rounded space-y-3">
            <span className="font-mono text-3xl font-black text-[#7C3AED]">03 //</span>
            <h3 className="font-display font-bold text-lg text-[#F5F2EA]">0–100 Transparent AI Score</h3>
            <p className="text-xs text-[#8B8B93] leading-relaxed">
              Combines rating ratio, NLP sentiment percentage, aspect breakdown, review authenticity, and recency into one objective metric.
            </p>
          </div>
        </div>
      </section>

      {/* Catalog & Filter Bar */}
      <section id="explore-catalog" className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#25252B] pb-4">
          <div>
            <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block mb-1">
              [CHAPTER 02 // CATALOG]
            </span>
            <h2 className="font-display text-2xl font-bold text-[#F5F2EA]">
              TOP RANKED PRODUCT INTEL
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded font-mono text-xs font-bold uppercase transition-all ${
                  category === cat
                    ? 'bg-[#C7FF3D] text-[#0B0B0D]'
                    : 'bg-[#121216] text-[#8B8B93] border border-[#25252B] hover:text-[#F5F2EA]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="editorial-card rounded p-6 h-80 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 editorial-card rounded p-8">
            <Layers className="w-10 h-10 text-[#8B8B93] mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#F5F2EA]">NO INTEL FOUND</h3>
            <p className="text-xs font-mono text-[#8B8B93] mt-1">Try resetting search parameters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((prod, idx) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onSelect={onSelectProduct}
                onCompareToggle={onCompareToggle}
                isCompared={comparedIds.includes(prod.id)}
                featured={idx === 0}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
