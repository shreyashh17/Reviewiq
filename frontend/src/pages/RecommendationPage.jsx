import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, Award, Zap, Star } from 'lucide-react';
import ScoreBadge from '../components/ScoreBadge';
import { getRecommendations } from '../services/api';

export default function RecommendationPage({ onSelectProduct }) {
  const [budget, setBudget] = useState(80000);
  const [category, setCategory] = useState('Smartphones');
  const [usage, setUsage] = useState('daily');
  const [priorities, setPriorities] = useState(['Camera', 'Battery']);

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const availableFeatures = [
    { id: 'Camera', icon: '📸', desc: 'Sharp portraits & optics' },
    { id: 'Battery', icon: '⚡', desc: 'All-day endurance & fast charge' },
    { id: 'Gaming', icon: '🎮', desc: 'High FPS & cooling' },
    { id: 'Performance', icon: '🚀', desc: 'Speed & multi-tasking' },
    { id: 'Design', icon: '✨', desc: 'Premium materials & feel' },
    { id: 'Price', icon: '💰', desc: 'Maximum value per rupee' }
  ];

  const usages = [
    { id: 'daily', title: 'DAILY USE', desc: 'Social media, calls, web browsing' },
    { id: 'gaming', title: 'HEAVY GAMING', desc: 'Max graphics, high frame rates' },
    { id: 'photography', title: 'CAMERA & CREATIVE', desc: 'Video, portraits, night mode' },
    { id: 'business', title: 'BUSINESS & WORK', desc: 'Battery, security, multitasking' }
  ];

  const handleTogglePriority = (featId) => {
    if (priorities.includes(featId)) {
      setPriorities(priorities.filter((f) => f !== featId));
    } else {
      setPriorities([...priorities, featId]);
    }
  };

  const handleCalculateMatch = async () => {
    setLoading(true);
    try {
      const payload = {
        budget: parseFloat(budget),
        category,
        usage,
        important_features: priorities
      };
      const res = await getRecommendations(payload);
      setResults(res.data);
    } catch (err) {
      console.error("Recommendation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 pb-20">
      
      {/* Visual Header */}
      <div className="editorial-card p-6 md:p-8 rounded space-y-3">
        <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block">
          [CHAPTER 04 // INTERACTIVE QUIZ JOURNEY]
        </span>
        <h1 className="font-display text-3xl md:text-5xl font-extrabold text-[#F5F2EA]">
          FIND YOUR MATCH
        </h1>
        <p className="text-xs text-[#8B8B93] max-w-xl font-mono">
          Configure your budget, usage profile, and trait priorities to uncover your algorithmically ideal match.
        </p>
      </div>

      {/* Interactive Selection Journey */}
      <div className="space-y-8">
        
        {/* Step 1: Category */}
        <div className="space-y-3">
          <span className="font-mono text-xs font-bold text-[#C7FF3D] uppercase">01 // SELECT CATEGORY</span>
          <div className="flex flex-wrap gap-2">
            {['Smartphones', 'Laptops', 'Headphones', 'Smartwatches'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded font-mono text-xs font-bold uppercase transition-all ${
                  category === cat
                    ? 'bg-[#C7FF3D] text-[#0B0B0D]'
                    : 'bg-[#121216] text-[#8B8B93] border border-[#25252B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Budget */}
        <div className="space-y-3">
          <div className="flex justify-between font-mono text-xs">
            <span className="font-bold text-[#C7FF3D] uppercase">02 // MAX BUDGET LIMIT</span>
            <span className="font-black text-lg text-[#F5F2EA]">₹{parseFloat(budget).toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={10000}
            max={200000}
            step={5000}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full h-2 bg-[#121216] accent-[#C7FF3D] cursor-pointer"
          />
        </div>

        {/* Step 3: Usage Profile */}
        <div className="space-y-3">
          <span className="font-mono text-xs font-bold text-[#C7FF3D] uppercase">03 // USAGE PROFILE</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {usages.map((u) => (
              <div
                key={u.id}
                onClick={() => setUsage(u.id)}
                className={`editorial-card p-4 rounded cursor-pointer transition-all ${
                  usage === u.id ? 'border-[#C7FF3D] bg-[#C7FF3D]/5' : ''
                }`}
              >
                <h4 className="font-mono text-xs font-bold text-[#F5F2EA]">{u.title}</h4>
                <p className="text-[11px] text-[#8B8B93] mt-1 font-sans">{u.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Step 4: Priorities */}
        <div className="space-y-3">
          <span className="font-mono text-xs font-bold text-[#C7FF3D] uppercase">04 // TRAIT PRIORITIES</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {availableFeatures.map((feat) => {
              const isSelected = priorities.includes(feat.id);
              return (
                <div
                  key={feat.id}
                  onClick={() => handleTogglePriority(feat.id)}
                  className={`editorial-card p-3 rounded cursor-pointer text-center space-y-1 transition-all ${
                    isSelected ? 'border-[#C7FF3D] bg-[#C7FF3D]/10 text-[#C7FF3D]' : 'text-[#8B8B93]'
                  }`}
                >
                  <span className="text-xl block">{feat.icon}</span>
                  <span className="font-mono text-xs font-bold block text-[#F5F2EA]">{feat.id}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4">
          <button
            onClick={handleCalculateMatch}
            disabled={loading}
            className="btn-lime w-full py-4 rounded text-sm font-mono font-bold tracking-wider flex items-center justify-center gap-2 shadow-xl"
          >
            <Zap className="w-4 h-4" /> REVEAL ALGORITHMIC 94%+ MATCH
          </button>
        </div>
      </div>

      {/* Reveal Section */}
      {loading ? (
        <div className="py-20 text-center font-mono text-xs text-[#C7FF3D] animate-pulse">
          &gt; REVEALING TOP MATCH INTEL...
        </div>
      ) : results && results.top_recommendation ? (
        <div className="editorial-card p-6 md:p-10 rounded border-2 border-[#C7FF3D] bg-[#C7FF3D]/5 space-y-6">
          <div className="flex justify-between items-start font-mono">
            <span className="text-4xl md:text-6xl font-black text-[#C7FF3D]">
              94% MATCH
            </span>
            <ScoreBadge score={results.top_recommendation.product.ai_score} size="md" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 h-56 rounded overflow-hidden bg-[#0B0B0D] border border-[#25252B]">
              <img
                src={results.top_recommendation.product.image_url}
                alt={results.top_recommendation.product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-8 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#F5F2EA]">
                {results.top_recommendation.product.name}
              </h2>
              <span className="font-mono text-xl font-black text-[#F5F2EA] block">
                ₹{results.top_recommendation.product.price?.toLocaleString()}
              </span>

              <div className="p-4 bg-[#0B0B0D] border border-[#25252B] font-mono text-xs text-[#8B8B93] rounded">
                <span className="text-[#C7FF3D] font-bold block mb-1">[EXPLAINABLE AI DECISION]</span>
                <p className="text-[#F5F2EA] font-sans">{results.top_recommendation.explanation}</p>
              </div>

              <button
                onClick={() => onSelectProduct(results.top_recommendation.product.id)}
                className="btn-lime px-5 py-2.5 rounded text-xs font-mono font-bold"
              >
                VIEW FULL MAGAZINE INTEL →
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
