import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Star, ShieldCheck, ShieldAlert, ThumbsUp, ThumbsDown, 
  BarChart2, Play, CheckCircle2, AlertTriangle, Scale, ArrowUpRight 
} from 'lucide-react';
import ScoreBadge from '../components/ScoreBadge';
import { fetchProductById, fetchProductReviews, analyzeSingleReview } from '../services/api';

export default function ProductDetailPage({ productId, onBack, onCompareToggle, isCompared }) {
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentimentFilter, setSentimentFilter] = useState('All');

  // Live Sandbox state
  const [sandboxText, setSandboxText] = useState('Camera quality is fantastic and picture clarity is sharp, but battery drains quickly during heavy gaming.');
  const [sandboxRating, setSandboxRating] = useState(5.0);
  const [sandboxResult, setSandboxResult] = useState(null);
  const [sandboxLoading, setSandboxLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [productId, sentimentFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const pRes = await fetchProductById(productId);
      setProduct(pRes.data);

      const rRes = await fetchProductReviews(productId, { sentiment: sentimentFilter });
      setReviews(rRes.data.reviews || []);
    } catch (err) {
      console.error("Error loading product details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunSandbox = async () => {
    if (!sandboxText.trim()) return;
    setSandboxLoading(true);
    try {
      const res = await analyzeSingleReview(sandboxText, sandboxRating, product?.name);
      setSandboxResult(res.data);
    } catch (err) {
      console.error("Sandbox error:", err);
    } finally {
      setSandboxLoading(false);
    }
  };

  if (loading || !product) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="font-mono text-xs text-[#C7FF3D] animate-pulse">
          &gt; DECODING MAGAZINE INTEL FOR PRODUCT #{productId}...
        </div>
      </div>
    );
  }

  const aspectsList = Object.entries(product.aspect_scores || {}).map(([k, v]) => ({
    name: k,
    score: v.score,
    positive: v.positive || 0,
    negative: v.negative || 0
  }));

  return (
    <div className="space-y-12 pb-20">
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="font-mono text-xs font-bold uppercase tracking-wider text-[#8B8B93] hover:text-[#C7FF3D] flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" /> ← BACK TO EXPLORE CATALOG
      </button>

      {/* Magazine Editorial Hero Grid */}
      <div className="editorial-card rounded p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative">
        
        {/* Left Column: Product Image */}
        <div className="lg:col-span-5 h-80 lg:h-96 rounded overflow-hidden bg-[#0B0B0D] border border-[#25252B]">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Column: Title, Metadata, AI Score */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#25252B] pb-4">
            <div>
              <div className="flex items-center gap-2 mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8B8B93]">
                <span className="px-2 py-0.5 bg-[#0B0B0D] text-[#C7FF3D] border border-[#25252B] rounded">
                  {product.category}
                </span>
                <span>BRAND: {product.brand}</span>
              </div>
              <h1 className="font-display text-3xl md:text-5xl font-extrabold text-[#F5F2EA] leading-tight">
                {product.name}
              </h1>
            </div>

            <ScoreBadge score={product.ai_score} breakdown={product.score_breakdown} size="lg" />
          </div>

          <p className="text-xs md:text-sm text-[#8B8B93] leading-relaxed font-sans">
            {product.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[#25252B] font-mono">
            <div>
              <span className="text-[10px] text-[#8B8B93] block uppercase tracking-wider">MARKET PRICE</span>
              <span className="text-2xl font-black text-[#F5F2EA]">₹{product.price?.toLocaleString()}</span>
            </div>

            <div>
              <span className="text-[10px] text-[#8B8B93] block uppercase tracking-wider">RATING SCORE</span>
              <div className="flex items-center gap-1 text-sm font-bold text-[#F5F2EA]">
                <Star className="w-4 h-4 fill-[#C7FF3D] text-[#C7FF3D]" />
                <span>{product.rating} / 5</span>
                <span className="text-[10px] text-[#8B8B93] font-normal">({product.total_reviews})</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-[#8B8B93] block uppercase tracking-wider">INTEL ACCURACY</span>
              <span className="text-sm font-bold text-[#C7FF3D] flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                {product.reliability_score}% Authentic
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => onCompareToggle(product.id)}
              className={`px-5 py-2.5 rounded font-mono text-xs font-bold uppercase transition-all ${
                isCompared
                  ? 'bg-[#C7FF3D] text-[#0B0B0D]'
                  : 'bg-[#121216] text-[#F5F2EA] border border-[#25252B] hover:border-[#C7FF3D]'
              }`}
            >
              {isCompared ? 'ADDED TO BATTLE COMPARE' : '+ ADD TO COMPARE BATTLE'}
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Aspect Performance Heatmap & Bars */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#25252B] pb-3">
          <div>
            <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block">
              [ASPECT BREAKDOWN]
            </span>
            <h2 className="font-display text-xl font-bold text-[#F5F2EA]">
              HARDWARE & TRAIT SATISFACTION SCORES
            </h2>
          </div>
          <span className="font-mono text-xs text-[#8B8B93]">
            AVG ASPECT SCORE: <strong className="text-[#C7FF3D]">{product.avg_aspect_score}/100</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {aspectsList.map((asp) => {
            let barColor = "bg-[#C7FF3D]";
            if (asp.score < 60) barColor = "bg-[#FF5C5C]";
            else if (asp.score < 78) barColor = "bg-[#4CC9F0]";

            return (
              <div key={asp.name} className="editorial-card p-4 rounded font-mono space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase">
                  <span className="text-[#F5F2EA]">{asp.name}</span>
                  <span className="text-[#C7FF3D]">{asp.score} / 100</span>
                </div>

                <div className="w-full h-2 bg-[#0B0B0D] border border-[#25252B] overflow-hidden">
                  <div className={`h-full ${barColor}`} style={{ width: `${asp.score}%` }} />
                </div>

                <div className="flex justify-between text-[10px] text-[#8B8B93]">
                  <span>POS MENTIONS: {asp.positive}</span>
                  <span>NEG MENTIONS: {asp.negative}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sections: WHAT PEOPLE ACTUALLY THINK, CUSTOMERS LOVE, CUSTOMERS HATE */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CUSTOMERS LOVE */}
        <div className="editorial-card p-6 rounded border-l-4 border-l-[#C7FF3D] space-y-4">
          <h3 className="font-display text-lg font-bold text-[#C7FF3D] uppercase flex items-center gap-2">
            <ThumbsUp className="w-5 h-5" /> CUSTOMERS LOVE
          </h3>
          <ul className="space-y-2 font-sans text-xs text-[#F5F2EA]">
            {product.likes?.map((like, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C7FF3D] shrink-0 mt-0.5" />
                <span>{like}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CUSTOMERS HATE */}
        <div className="editorial-card p-6 rounded border-l-4 border-l-[#FF5C5C] space-y-4">
          <h3 className="font-display text-lg font-bold text-[#FF5C5C] uppercase flex items-center gap-2">
            <ThumbsDown className="w-5 h-5" /> CUSTOMERS HATE (COMPLAINTS)
          </h3>
          <ul className="space-y-2 font-sans text-xs text-[#F5F2EA]">
            {product.complaints?.map((comp, i) => (
              <li key={i} className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#FF5C5C] shrink-0 mt-0.5" />
                <span>{comp}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Live NLP Review Analysis Sandbox */}
      <section className="editorial-card p-6 md:p-8 rounded border border-[#C7FF3D]/40 space-y-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-[#C7FF3D] text-[#0B0B0D] rounded">
            LIVE SANDBOX
          </span>
          <h3 className="font-display text-lg font-bold text-[#F5F2EA]">TEST CUSTOM REVIEW TEXT</h3>
        </div>

        <textarea
          rows={3}
          value={sandboxText}
          onChange={(e) => setSandboxText(e.target.value)}
          className="w-full p-3 bg-[#0B0B0D] border border-[#25252B] focus:border-[#C7FF3D] font-mono text-xs text-[#F5F2EA] rounded"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-[#8B8B93]">STAR RATING:</span>
            <input
              type="number"
              min={1}
              max={5}
              value={sandboxRating}
              onChange={(e) => setSandboxRating(parseFloat(e.target.value))}
              className="w-14 p-1 bg-[#0B0B0D] border border-[#25252B] text-center font-bold text-[#C7FF3D]"
            />
          </div>

          <button
            onClick={handleRunSandbox}
            disabled={sandboxLoading || !sandboxText.trim()}
            className="btn-lime px-4 py-2 rounded text-xs font-mono font-bold uppercase flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-[#0B0B0D]" />
            <span>EXECUTE NLP INTEL</span>
          </button>
        </div>

        {sandboxResult && (
          <div className="p-4 bg-[#0B0B0D] border border-[#25252B] font-mono text-xs space-y-2 rounded">
            <div className="flex justify-between border-b border-[#25252B] pb-2">
              <span>PREDICTED SENTIMENT: <strong className="text-[#C7FF3D]">{sandboxResult.sentiment}</strong></span>
              <span>CONFIDENCE: <strong className="text-[#4CC9F0]">{(sandboxResult.confidence * 100).toFixed(0)}%</strong></span>
            </div>
            <div>
              <span>EXTRACTED ASPECTS: </span>
              {sandboxResult.aspects?.map((a, i) => (
                <span key={i} className="mr-2 text-[#C7FF3D]">{a.aspect}: {a.sentiment}</span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Verified Reviews Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center border-b border-[#25252B] pb-3">
          <h3 className="font-display text-lg font-bold text-[#F5F2EA] uppercase">
            WHAT PEOPLE ACTUALLY THINK ({reviews.length})
          </h3>

          <div className="flex items-center gap-1.5 font-mono text-xs">
            {['All', 'Positive', 'Neutral', 'Negative'].map((s) => (
              <button
                key={s}
                onClick={() => setSentimentFilter(s)}
                className={`px-3 py-1 rounded uppercase font-bold ${
                  sentimentFilter === s
                    ? 'bg-[#C7FF3D] text-[#0B0B0D]'
                    : 'bg-[#121216] text-[#8B8B93] border border-[#25252B]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="editorial-card p-5 rounded space-y-2 border-[#25252B]">
              <div className="flex justify-between font-mono text-xs">
                <span className="font-bold text-[#F5F2EA]">{r.user_name || 'Customer'}</span>
                <span className="text-[#8B8B93]">{r.review_date}</span>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <div className="flex text-[#C7FF3D]">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <Star key={st} className={`w-3 h-3 ${st <= r.rating ? 'fill-[#C7FF3D]' : 'text-[#25252B]'}`} />
                  ))}
                </div>
                <span className="text-[#8B8B93] uppercase font-bold">[{r.sentiment}]</span>
              </div>

              <p className="text-xs text-[#F5F2EA] font-sans leading-relaxed">{r.review_text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
