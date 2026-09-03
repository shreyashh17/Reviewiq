import React, { useState } from 'react';
import { Sparkles, Info } from 'lucide-react';

export default function ScoreBadge({ score = 85, breakdown = null, size = "md" }) {
  const [showTooltip, setShowTooltip] = useState(false);

  const numScore = parseFloat(score) || 0;
  
  let labelText = "EXCELLENT";
  let accentColor = "text-[#C7FF3D]";
  let barColor = "bg-[#C7FF3D]";
  let borderStyle = "border-[#C7FF3D]/40";
  
  if (numScore < 60) {
    labelText = "BELOW AVG";
    accentColor = "text-[#FF5C5C]";
    barColor = "bg-[#FF5C5C]";
    borderStyle = "border-[#FF5C5C]/40";
  } else if (numScore < 75) {
    labelText = "AVERAGE";
    accentColor = "text-[#4CC9F0]";
    barColor = "bg-[#4CC9F0]";
    borderStyle = "border-[#4CC9F0]/40";
  } else if (numScore < 88) {
    labelText = "VERY GOOD";
    accentColor = "text-[#C7FF3D]";
    barColor = "bg-[#C7FF3D]";
    borderStyle = "border-[#C7FF3D]/40";
  }

  return (
    <div className="relative inline-block">
      {/* Editorial Oversized Score Box */}
      <div 
        className={`bg-[#121216] border ${borderStyle} rounded p-2.5 flex items-center gap-3 cursor-pointer transition-transform hover:scale-105 select-none`}
        onClick={() => setShowTooltip(!showTooltip)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl font-black text-[#F5F2EA] leading-none">
              {numScore}
            </span>
            <span className="font-mono text-[10px] text-[#8B8B93] font-bold uppercase">/100</span>
          </div>
          <span className={`font-mono text-[9px] font-bold tracking-widest uppercase mt-0.5 ${accentColor}`}>
            {labelText}
          </span>
        </div>

        {/* Horizontal Tick Performance Gauge */}
        <div className="w-14 flex flex-col gap-1">
          <div className="w-full h-1.5 bg-[#25252B] rounded-none overflow-hidden relative">
            <div 
              className={`h-full ${barColor}`} 
              style={{ width: `${Math.min(100, Math.max(0, numScore))}%` }}
            />
          </div>
          <div className="flex justify-between text-[7px] font-mono text-[#8B8B93]">
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* Editorial Breakdown Popover */}
      {showTooltip && (
        <div className="absolute z-50 bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 p-4 bg-[#121216] border border-[#C7FF3D] rounded shadow-2xl text-xs font-mono text-[#F5F2EA]">
          <div className="flex items-center justify-between font-bold text-[#C7FF3D] border-b border-[#25252B] pb-2 mb-2 uppercase tracking-wider text-[11px]">
            <span>[AI SCORE FORMULA]</span>
            <span>{numScore}/100</span>
          </div>
          {breakdown ? (
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#8B8B93]">Rating Distribution (25%):</span>
                <span className="text-[#C7FF3D]">+{breakdown.rating_contrib || 20}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B8B93]">NLP Sentiment Ratio (35%):</span>
                <span className="text-[#C7FF3D]">+{breakdown.sentiment_contrib || 28}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B8B93]">Aspect Performance (20%):</span>
                <span className="text-[#4CC9F0]">+{breakdown.aspect_contrib || 16}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B8B93]">Review Reliability (10%):</span>
                <span className="text-[#7C3AED]">+{breakdown.reliability_contrib || 9}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B8B93]">Recency Factor (10%):</span>
                <span className="text-[#8B8B93]">+{breakdown.recency_contrib || 9}</span>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-[#8B8B93] leading-relaxed">
              Transparent 0-100 score computed from rating distribution, NLP sentiment ratio, aspect satisfaction, review reliability index, and recency.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
