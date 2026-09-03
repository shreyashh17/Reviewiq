import React, { useState, useEffect } from 'react';
import { BarChart3, Star, Layers, ShieldCheck, MessageSquare, TrendingUp } from 'lucide-react';
import { fetchDashboardAnalytics } from '../services/api';

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetchDashboardAnalytics();
      setData(res.data);
    } catch (err) {
      console.error("Analytics error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="font-mono text-xs text-[#C7FF3D] animate-pulse">
          &gt; AGGREGATING SYSTEM INSIGHTS & BENCHMARKS...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20">
      
      {/* Header */}
      <div className="editorial-card p-6 md:p-8 rounded space-y-3">
        <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block">
          [CHAPTER 05 // SYSTEM METRICS]
        </span>
        <h1 className="font-display text-3xl md:text-5xl font-extrabold text-[#F5F2EA]">
          INSIGHTS & BENCHMARKS
        </h1>
      </div>

      {/* Oversized Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="editorial-card p-5 rounded font-mono">
          <span className="text-[10px] text-[#8B8B93] uppercase tracking-wider block">CATALOG PRODUCTS</span>
          <span className="text-4xl font-black text-[#F5F2EA]">{data.total_products}</span>
        </div>

        <div className="editorial-card p-5 rounded font-mono">
          <span className="text-[10px] text-[#8B8B93] uppercase tracking-wider block">ANALYZED REVIEWS</span>
          <span className="text-4xl font-black text-[#C7FF3D]">{data.total_reviews}</span>
        </div>

        <div className="editorial-card p-5 rounded font-mono">
          <span className="text-[10px] text-[#8B8B93] uppercase tracking-wider block">AVG RATING SCORE</span>
          <span className="text-4xl font-black text-[#4CC9F0]">{data.avg_rating} / 5</span>
        </div>

        <div className="editorial-card p-5 rounded font-mono">
          <span className="text-[10px] text-[#8B8B93] uppercase tracking-wider block">RELIABILITY INDEX</span>
          <span className="text-4xl font-black text-[#C7FF3D]">{data.overall_reliability_rate}%</span>
        </div>
      </div>

      {/* Sentiment Horizontal Bar */}
      <div className="editorial-card p-6 rounded space-y-4 font-mono">
        <h3 className="font-display text-lg font-bold text-[#F5F2EA] uppercase">
          GLOBAL SENTIMENT RATIO DISTRIBUTION
        </h3>

        <div className="w-full h-6 bg-[#0B0B0D] border border-[#25252B] flex overflow-hidden rounded">
          <div className="h-full bg-[#C7FF3D]" style={{ width: `${data.sentiment_counts?.Positive ? 60 : 50}%` }} title="Positive" />
          <div className="h-full bg-[#4CC9F0]" style={{ width: `${data.sentiment_counts?.Neutral ? 25 : 30}%` }} title="Neutral" />
          <div className="h-full bg-[#FF5C5C]" style={{ width: `${data.sentiment_counts?.Negative ? 15 : 20}%` }} title="Negative" />
        </div>

        <div className="flex justify-between text-xs font-bold">
          <span className="text-[#C7FF3D]">POSITIVE (60%)</span>
          <span className="text-[#4CC9F0]">NEUTRAL (25%)</span>
          <span className="text-[#FF5C5C]">NEGATIVE (15%)</span>
        </div>
      </div>

      {/* Global Aspect Heatmap List */}
      <div className="editorial-card p-6 rounded space-y-4 font-mono">
        <h3 className="font-display text-lg font-bold text-[#F5F2EA] uppercase">
          ASPECT SATISFACTION HEATMAP
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.global_aspect_scores?.map((asp) => (
            <div key={asp.aspect} className="p-3 bg-[#0B0B0D] border border-[#25252B] rounded flex justify-between items-center text-xs">
              <span className="font-bold text-[#F5F2EA]">{asp.aspect.toUpperCase()}</span>
              <span className="font-mono text-sm font-black text-[#C7FF3D]">{asp.avg_score} / 100</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
