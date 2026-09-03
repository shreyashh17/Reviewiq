import React, { useState } from 'react';
import { Sparkles, Search, ArrowRight, BookOpen, MessageSquare, Terminal } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onSearch, onOpenDsrModal, onToggleChat }) {
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput);
      setActiveTab('home');
    }
  };

  const navLinks = [
    { id: 'home', label: 'Explore' },
    { id: 'rankings', label: 'Rankings' },
    { id: 'compare', label: 'Compare' },
    { id: 'analytics', label: 'Insights' },
    { id: 'admin', label: 'Admin Portal' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0B0D]/90 backdrop-blur-md border-b border-[#25252B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Editorial Stamp */}
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="flex items-center gap-2">
              <span className="text-2xl md:text-3xl font-display font-bold tracking-tight text-[#F5F2EA]">
                Review<span className="text-[#C7FF3D]">IQ</span>
              </span>
              <span className="inline-block w-2 h-2 rounded-full bg-[#C7FF3D] animate-pulse" />
            </div>
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded bg-[#121216] border border-[#25252B] font-mono text-[10px] uppercase text-[#8B8B93] tracking-widest">
              <Terminal className="w-3 h-3 text-[#C7FF3D]" />
              <span>SYS.V1.4 // VERIFIED INTEL</span>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = (activeTab === link.id) || (link.id === 'rankings' && activeTab === 'home');
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    if (link.id === 'rankings') {
                      setActiveTab('home');
                    } else {
                      setActiveTab(link.id);
                    }
                  }}
                  className={`text-xs font-mono font-bold uppercase tracking-wider transition-colors relative py-1 ${
                    isActive ? 'text-[#C7FF3D]' : 'text-[#8B8B93] hover:text-[#F5F2EA]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C7FF3D]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Find My Product CTA & Chatbot */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenDsrModal}
              className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#8B8B93] hover:text-[#F5F2EA] border border-[#25252B] rounded hover:border-[#C7FF3D] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#C7FF3D]" />
              <span>DSR Paper</span>
            </button>

            <button
              onClick={onToggleChat}
              className="flex items-center gap-2 px-3.5 py-2 rounded text-xs font-mono font-bold uppercase tracking-wider border border-[#25252B] bg-[#121216] hover:border-[#7C3AED] text-[#F5F2EA] transition-all"
            >
              <MessageSquare className="w-4 h-4 text-[#7C3AED]" />
              <span className="hidden sm:inline">AI Companion</span>
            </button>

            {/* Distinctive Electric Lime "FIND MY PRODUCT" CTA */}
            <button
              onClick={() => setActiveTab('recommend')}
              className="btn-lime px-4 py-2.5 rounded text-xs font-mono font-bold tracking-wider flex items-center gap-2 shadow-sm"
            >
              <span>FIND MY PRODUCT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Bar Row for Mobile / Quick Queries */}
        <div className="py-2.5 border-t border-[#25252B] flex items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search query: e.g. Best smartphone under ₹40,000 with good camera..."
              className="w-full py-1.5 pl-9 pr-4 rounded bg-[#121216] border border-[#25252B] text-xs font-mono text-[#F5F2EA] placeholder-[#8B8B93] focus:outline-none focus:border-[#C7FF3D] transition-colors"
            />
            <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-[#8B8B93]" />
          </form>

          <div className="hidden md:flex items-center gap-4 text-[10px] font-mono text-[#8B8B93] uppercase tracking-wider">
            <span>20+ PRODUCTS ANALYZED</span>
            <span>•</span>
            <span className="text-[#C7FF3D]">500+ REVIEWS DECODED</span>
          </div>
        </div>
      </div>
    </header>
  );
}
