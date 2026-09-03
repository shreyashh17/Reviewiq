import React from 'react';
import { Star, ShieldCheck, ArrowUpRight, Scale } from 'lucide-react';
import ScoreBadge from './ScoreBadge';

export default function ProductCard({ 
  product, 
  onSelect, 
  onCompareToggle, 
  isCompared = false,
  featured = false
}) {
  if (!product) return null;

  const topAspects = Object.entries(product.aspect_scores || {})
    .map(([k, v]) => ({ name: k, score: v.score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className={`editorial-card rounded p-5 flex flex-col justify-between group relative overflow-hidden ${
      featured ? 'md:col-span-2 border-[#C7FF3D]/50 bg-[#15151b]' : ''
    }`}>
      
      {/* Editorial Marker Badge */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-[#0B0B0D] text-[#C7FF3D] border border-[#25252B] rounded">
            {product.category}
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8B8B93]">
            {product.brand}
          </span>
        </div>

        <span className="font-mono text-[10px] uppercase text-[#8B8B93] tracking-widest">
          ID // #{product.id.toString().padStart(3, '0')}
        </span>
      </div>

      <div>
        {/* Large Tactile Product Imagery */}
        <div 
          onClick={() => onSelect(product.id)}
          className="relative w-full h-56 rounded overflow-hidden bg-[#0B0B0D] border border-[#25252B] mb-4 cursor-pointer"
        >
          <img
            src={product.image_url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
          />
          
          <div className="absolute top-3 right-3">
            <ScoreBadge score={product.ai_score} breakdown={product.score_breakdown} size="sm" />
          </div>

          <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#0B0B0D]/90 backdrop-blur border border-[#25252B] rounded font-mono text-[10px] text-[#C7FF3D] font-bold uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            <span>{product.reliability_score || 95}% INTEL ACCURACY</span>
          </div>
        </div>

        {/* Product Title */}
        <h3 
          onClick={() => onSelect(product.id)}
          className="font-display text-lg font-bold text-[#F5F2EA] group-hover:text-[#C7FF3D] transition-colors line-clamp-1 mb-1 cursor-pointer"
        >
          {product.name}
        </h3>

        {/* Price & Rating */}
        <div className="flex items-center justify-between border-b border-[#25252B] pb-3 mb-3">
          <span className="font-mono text-xl font-black text-[#F5F2EA]">
            ₹{parseFloat(product.price).toLocaleString('en-IN')}
          </span>

          <div className="flex items-center gap-1 font-mono text-xs text-[#8B8B93]">
            <Star className="w-3.5 h-3.5 fill-[#C7FF3D] text-[#C7FF3D]" />
            <span className="font-bold text-[#F5F2EA]">{product.rating}</span>
            <span>({product.total_reviews})</span>
          </div>
        </div>

        {/* Top Aspect Indicators */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {topAspects.map((asp) => (
            <span
              key={asp.name}
              className="font-mono text-[10px] font-semibold px-2 py-0.5 bg-[#0B0B0D] text-[#8B8B93] border border-[#25252B] rounded"
            >
              {asp.name.toUpperCase()}: <strong className="text-[#C7FF3D]">{asp.score}</strong>
            </span>
          ))}
        </div>
      </div>

      {/* Card Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-[#25252B]">
        <button
          onClick={() => onSelect(product.id)}
          className="flex-1 py-2 px-3 rounded bg-[#0B0B0D] hover:bg-[#181820] text-[#F5F2EA] hover:text-[#C7FF3D] border border-[#25252B] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
        >
          <span>DECISION INTEL</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => onCompareToggle(product.id)}
          className={`p-2 rounded border font-mono text-xs transition-all ${
            isCompared
              ? 'bg-[#C7FF3D] text-[#0B0B0D] border-[#C7FF3D]'
              : 'bg-[#0B0B0D] text-[#8B8B93] border-[#25252B] hover:text-[#F5F2EA]'
          }`}
          title="Compare product"
        >
          <Scale className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
