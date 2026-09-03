import React, { useState, useEffect } from 'react';
import { Scale, Trophy, X, Star, Check, AlertCircle, Sparkles } from 'lucide-react';
import ScoreBadge from '../components/ScoreBadge';
import { fetchProducts, compareProducts } from '../services/api';

export default function ComparisonPage({ initialSelectedIds = [], onSelectProduct }) {
  const [allProducts, setAllProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAllProducts();
  }, []);

  useEffect(() => {
    if (selectedIds.length >= 2) {
      runComparison();
    } else {
      setComparisonData(null);
    }
  }, [selectedIds]);

  const loadAllProducts = async () => {
    try {
      const res = await fetchProducts({ limit: 50 });
      const prods = res.data.products || [];
      setAllProducts(prods);

      if (selectedIds.length < 2 && prods.length >= 2) {
        setSelectedIds([prods[0].id, prods[1].id]);
      }
    } catch (err) {
      console.error("Error loading products:", err);
    }
  };

  const runComparison = async () => {
    setLoading(true);
    try {
      const res = await compareProducts(selectedIds);
      setComparisonData(res.data);
    } catch (err) {
      console.error("Comparison error:", err);
    } finally {
      setLoading(false);
    }
  };

  const addProductToCompare = (id) => {
    if (!id || selectedIds.includes(id) || selectedIds.length >= 4) return;
    setSelectedIds([...selectedIds, id]);
  };

  const removeProductFromCompare = (id) => {
    setSelectedIds(selectedIds.filter((item) => item !== id));
  };

  const products = comparisonData?.products || [];
  const winner = comparisonData?.winner;

  return (
    <div className="space-y-12 pb-20">
      
      {/* Header Statement */}
      <div className="editorial-card p-6 md:p-8 rounded space-y-4">
        <div className="flex items-center justify-between border-b border-[#25252B] pb-4">
          <div>
            <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block mb-1">
              [CHAPTER 03 // VISUAL BATTLE]
            </span>
            <h1 className="font-display text-3xl md:text-5xl font-extrabold text-[#F5F2EA]">
              WHO’S ACTUALLY WINNING?
            </h1>
          </div>
          <span className="font-mono text-xs text-[#8B8B93] uppercase">
            [SIDE-BY-SIDE HARDWARE BATTLE]
          </span>
        </div>

        {/* Selected Pickers */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {selectedIds.map((id) => {
            const p = allProducts.find((item) => item.id === id);
            return (
              <div
                key={id}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#0B0B0D] border border-[#C7FF3D]/40 text-[#F5F2EA] rounded"
              >
                <span className="font-bold">{p?.name || id}</span>
                <button onClick={() => removeProductFromCompare(id)} className="text-[#8B8B93] hover:text-[#FF5C5C]">
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}

          {selectedIds.length < 4 && (
            <select
              onChange={(e) => addProductToCompare(e.target.value)}
              value=""
              className="py-1.5 px-3 bg-[#0B0B0D] border border-[#25252B] text-xs text-[#8B8B93] rounded focus:border-[#C7FF3D]"
            >
              <option value="" disabled>+ ADD PRODUCT TO BATTLE...</option>
              {allProducts
                .filter((p) => !selectedIds.includes(p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (₹{p.price?.toLocaleString()})</option>
                ))}
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center font-mono text-xs text-[#C7FF3D] animate-pulse">
          &gt; RUNNING SIDE-BY-SIDE VISUAL HARDWARE BATTLE...
        </div>
      ) : products.length < 2 ? (
        <div className="text-center py-16 editorial-card rounded p-8">
          <Scale className="w-10 h-10 text-[#8B8B93] mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-[#F5F2EA]">SELECT AT LEAST 2 PRODUCTS TO COMPARE</h3>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Winner Verdict */}
          {winner && (
            <div className="editorial-card p-6 rounded border-l-4 border-l-[#C7FF3D] bg-[#C7FF3D]/5 flex items-start gap-4">
              <Trophy className="w-8 h-8 text-[#C7FF3D] shrink-0" />
              <div>
                <span className="font-mono text-[10px] font-bold uppercase text-[#C7FF3D] tracking-widest block">
                  [DECISION WINNER]
                </span>
                <h3 className="font-display text-xl font-extrabold text-[#F5F2EA]">
                  {winner.name} (AI SCORE: {winner.ai_score}/100)
                </h3>
                <p className="text-xs font-sans text-[#8B8B93] mt-1">{comparisonData.verdict}</p>
              </div>
            </div>
          )}

          {/* Dramatic Side-by-Side Product Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p, idx) => (
              <div key={p.id} className="editorial-card p-5 rounded space-y-4 relative">
                <div className="flex justify-between font-mono text-xs">
                  <span className="font-black text-2xl text-[#C7FF3D]">#{idx + 1}</span>
                  <ScoreBadge score={p.ai_score} size="sm" />
                </div>

                <div className="h-44 rounded overflow-hidden bg-[#0B0B0D] border border-[#25252B]">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                </div>

                <div>
                  <h4 className="font-display text-base font-bold text-[#F5F2EA] line-clamp-1">{p.name}</h4>
                  <span className="font-mono text-lg font-black text-[#F5F2EA] block">₹{p.price?.toLocaleString()}</span>
                </div>

                <div className="space-y-2 border-t border-[#25252B] pt-3 font-mono text-[11px]">
                  <span className="text-[#8B8B93] block font-bold">TOP STRENGTHS:</span>
                  {p.likes?.slice(0, 2).map((l, i) => (
                    <div key={i} className="text-[#C7FF3D] flex items-start gap-1">
                      <Check className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>{l}</span>
                    </div>
                  ))}

                  <span className="text-[#8B8B93] block font-bold pt-2">TRADE-OFFS:</span>
                  {p.complaints?.slice(0, 2).map((c, i) => (
                    <div key={i} className="text-[#FF5C5C] flex items-start gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
