import React, { useState } from 'react';
import Navbar from './components/Navbar';
import ChatbotDrawer from './components/ChatbotDrawer';
import DsrMethodologyModal from './components/DsrMethodologyModal';

import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import ComparisonPage from './pages/ComparisonPage';
import RecommendationPage from './pages/RecommendationPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import AdminPortal from './pages/AdminPortal';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [comparedIds, setComparedIds] = useState([]);
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDsrModalOpen, setIsDsrModalOpen] = useState(false);

  const handleSelectProduct = (id) => {
    setSelectedProductId(id);
    setActiveTab('product_detail');
  };

  const handleCompareToggle = (id) => {
    if (comparedIds.includes(id)) {
      setComparedIds(comparedIds.filter((item) => item !== id));
    } else {
      if (comparedIds.length >= 4) {
        alert("You can compare up to 4 products at once.");
        return;
      }
      setComparedIds([...comparedIds, id]);
    }
  };

  const handleSearchFromHeader = (query) => {
    setActiveTab('home');
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F5F2EA] flex flex-col font-sans selection:bg-[#C7FF3D] selection:text-[#0B0B0D]">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setSelectedProductId(null);
          setActiveTab(tab);
        }}
        onSearch={handleSearchFromHeader}
        onOpenDsrModal={() => setIsDsrModalOpen(true)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
      />

      {/* Floating Sticky Comparison Bar */}
      {comparedIds.length > 0 && (
        <div className="fixed bottom-6 left-6 z-40 px-4 py-2.5 bg-[#121216] border border-[#C7FF3D] rounded flex items-center gap-4 shadow-2xl font-mono text-xs">
          <span className="font-bold text-[#C7FF3D]">
            [{comparedIds.length}/4 BATTLE SELECTED]
          </span>
          <button
            onClick={() => setActiveTab('compare')}
            className="btn-lime px-3 py-1 rounded text-[11px] font-bold"
          >
            COMPARE BATTLE →
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'home' && (
          <HomePage
            onSelectProduct={handleSelectProduct}
            onCompareToggle={handleCompareToggle}
            comparedIds={comparedIds}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'product_detail' && selectedProductId && (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => setActiveTab('home')}
            onCompareToggle={handleCompareToggle}
            isCompared={comparedIds.includes(selectedProductId)}
          />
        )}

        {activeTab === 'compare' && (
          <ComparisonPage
            initialSelectedIds={comparedIds}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeTab === 'recommend' && (
          <RecommendationPage
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard />
        )}

        {activeTab === 'admin' && (
          <AdminPortal />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#25252B] bg-[#0B0B0D] py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-[#25252B] pb-8">
            <h2 className="font-display text-2xl md:text-4xl font-extrabold text-[#F5F2EA] max-w-xl leading-tight">
              “Your next purchase deserves better than 4.7 stars.”
            </h2>

            <button
              onClick={() => setActiveTab('recommend')}
              className="btn-lime px-6 py-3 rounded text-xs font-mono font-bold"
            >
              FIND MY PRODUCT NOW →
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-[#8B8B93]">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#F5F2EA]">ReviewIQ</span>
              <span>— AI PRODUCT REVIEW INTELLIGENCE PLATFORM</span>
            </div>

            <div>
              <span>DESIGNED WITH EDITORIAL INTEL & DSR METHODOLOGY</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Shopping Companion Assistant */}
      <ChatbotDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

      {/* DSR Methodology Modal */}
      <DsrMethodologyModal
        isOpen={isDsrModalOpen}
        onClose={() => setIsDsrModalOpen(false)}
      />
    </div>
  );
}
