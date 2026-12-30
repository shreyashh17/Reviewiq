import React, { useState, useEffect } from 'react';
import { 
  Sliders, Upload, Cpu, CheckCircle2, AlertCircle, RefreshCw, 
  Settings, ShoppingBag, Download, ArrowRight
} from 'lucide-react';
import { 
  fetchModelsInfo, selectActiveModel, trainModels, 
  uploadReviewsCsv, fetchAspectWeights, updateAspectWeights,
  importAmazonReviews
} from '../services/api';

export default function AdminPortal() {
  const [modelsData, setModelsData] = useState(null);
  const [activeModel, setActiveModel] = useState('Logistic Regression');
  const [loading, setLoading] = useState(true);

  // Amazon API state
  const [amazonAsin, setAmazonAsin] = useState('B0CHX1W1XY');
  const [amazonImporting, setAmazonImporting] = useState(false);
  const [amazonStatus, setAmazonStatus] = useState(null);

  // CSV upload state
  const [csvFile, setCsvFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  // Aspect weight sliders state
  const [weights, setWeights] = useState({
    rating: 0.25,
    sentiment: 0.35,
    aspects: 0.20,
    reliability: 0.10,
    recency: 0.10
  });
  const [savingWeights, setSavingWeights] = useState(false);
  const [weightStatus, setWeightStatus] = useState(null);

  const topAmazonAsins = [
    { asin: 'B0CHX1W1XY', name: 'iPhone 15 Pro' },
    { asin: 'B0CX23V6X5', name: 'Galaxy S24 Ultra' },
    { asin: 'B0BTNWV9L8', name: 'MacBook Air M3' },
    { asin: 'B09X5P2GWB', name: 'Sony WH-1000XM5' },
    { asin: 'B0CHWR1C6Z', name: 'Apple Watch Series 9' }
  ];

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const mRes = await fetchModelsInfo();
      setModelsData(mRes.data);
      setActiveModel(mRes.data.active_model || 'Logistic Regression');

      const wRes = await fetchAspectWeights();
      if (wRes.data.aspect_weights) {
        setWeights(wRes.data.aspect_weights);
      }
    } catch (err) {
      console.error("Admin data error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAmazonImportSubmit = async (e) => {
    e.preventDefault();
    if (!amazonAsin.trim()) return;

    setAmazonImporting(true);
    setAmazonStatus(null);
    try {
      const res = await importAmazonReviews(amazonAsin, 25);
      setAmazonStatus({
        type: 'success',
        message: res.data.message
      });
      await loadAdminData();
    } catch (err) {
      setAmazonStatus({
        type: 'error',
        message: err.response?.data?.detail || "Failed to fetch Amazon reviews."
      });
    } finally {
      setAmazonImporting(false);
    }
  };

  const handleTrainModels = async () => {
    setLoading(true);
    try {
      await trainModels();
      await loadAdminData();
    } catch (err) {
      console.error("Train error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectActiveModel = async (modelName) => {
    try {
      await selectActiveModel(modelName);
      setActiveModel(modelName);
    } catch (err) {
      console.error("Select model error:", err);
    }
  };

  const handleCsvUploadSubmit = async (e) => {
    e.preventDefault();
    if (!csvFile) return;

    setUploading(true);
    setUploadStatus(null);
    try {
      const res = await uploadReviewsCsv(csvFile);
      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded & processed ${res.data.uploaded_reviews_count} reviews across ${res.data.products_processed_count} products!`
      });
      setCsvFile(null);
      await loadAdminData();
    } catch (err) {
      setUploadStatus({
        type: 'error',
        message: err.response?.data?.detail || "CSV upload failed."
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveWeights = async (e) => {
    e.preventDefault();
    setSavingWeights(true);
    setWeightStatus(null);
    try {
      const res = await updateAspectWeights(weights);
      setWeightStatus({
        type: 'success',
        message: res.data.message
      });
    } catch (err) {
      setWeightStatus({
        type: 'error',
        message: err.response?.data?.detail || "Weight update failed."
      });
    } finally {
      setSavingWeights(false);
    }
  };

  const totalWeightSum = Object.values(weights).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-8 pb-16 font-mono text-xs">
      
      <div className="editorial-card p-4 rounded">
        <label className="block mb-2">Administrator key (required for changes on hosted deployments)</label>
        <input type="password" autoComplete="off" className="w-full bg-[#121216] border border-[#25252B] p-2 rounded" defaultValue={sessionStorage.getItem('reviewiq_admin_key') || ''} onChange={e => sessionStorage.setItem('reviewiq_admin_key', e.target.value)} />
      </div>
      {/* Header */}
      <div className="editorial-card p-6 md:p-8 rounded border border-[#C7FF3D]/40 space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold text-[#C7FF3D] uppercase tracking-widest block">
              [CHAPTER 06 // SYSTEM CONTROL & INGESTION]
            </span>
            <h1 className="font-display text-2xl md:text-4xl font-extrabold text-[#F5F2EA]">
              ADMIN & AMAZON REVIEWS INGESTION
            </h1>
          </div>

          <button
            onClick={handleTrainModels}
            disabled={loading}
            className="btn-lime px-4 py-2.5 rounded font-mono text-xs font-bold uppercase flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>RETRAIN NLP MODELS</span>
          </button>
        </div>
      </div>

      {/* Amazon API Direct Review Ingestion Card */}
      <div className="editorial-card p-6 rounded space-y-4 border-l-4 border-l-[#C7FF3D]">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#C7FF3D]" />
          <h3 className="font-display text-lg font-bold text-[#F5F2EA] uppercase">
            AMAZON CATALOG SAMPLE REVIEWS
          </h3>
        </div>

        <p className="text-[#8B8B93] text-xs">
          Analyze simulated sample reviews by entering an ASIN. This does not fetch live Amazon customer reviews.
        </p>

        {/* Quick Quick ASIN Chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="text-[#8B8B93] font-bold py-1">POPULAR ASINS:</span>
          {topAmazonAsins.map((item) => (
            <button
              key={item.asin}
              onClick={() => setAmazonAsin(item.asin)}
              className={`px-2.5 py-1 rounded border text-[10px] uppercase font-bold transition-all ${
                amazonAsin === item.asin
                  ? 'bg-[#C7FF3D] text-[#0B0B0D] border-[#C7FF3D]'
                  : 'bg-[#0B0B0D] text-[#F5F2EA] border-[#25252B] hover:border-[#C7FF3D]'
              }`}
            >
              {item.name} ({item.asin})
            </button>
          ))}
        </div>

        <form onSubmit={handleAmazonImportSubmit} className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <input
            type="text"
            value={amazonAsin}
            onChange={(e) => setAmazonAsin(e.target.value)}
            placeholder="Enter Amazon ASIN e.g. B0CHX1W1XY..."
            className="w-full sm:w-80 py-2.5 px-3 bg-[#0B0B0D] border border-[#25252B] focus:border-[#C7FF3D] font-mono text-xs text-[#F5F2EA] rounded"
          />

          <button
            type="submit"
            disabled={amazonImporting || !amazonAsin.trim()}
            className="btn-lime px-5 py-2.5 rounded font-mono text-xs font-bold uppercase flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{amazonImporting ? 'FETCHING AMAZON REVIEWS...' : 'INGEST AMAZON REVIEWS'}</span>
          </button>
        </form>

        {amazonStatus && (
          <div className={`p-3 rounded text-xs font-bold flex items-center gap-2 ${
            amazonStatus.type === 'success' ? 'bg-[#C7FF3D]/10 text-[#C7FF3D] border border-[#C7FF3D]' : 'bg-[#FF5C5C]/10 text-[#FF5C5C] border border-[#FF5C5C]'
          }`}>
            {amazonStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{amazonStatus.message}</span>
          </div>
        )}
      </div>

      {/* CSV File Dataset Upload */}
      <div className="editorial-card p-6 rounded space-y-4">
        <h3 className="font-display text-lg font-bold text-[#F5F2EA] uppercase flex items-center gap-2">
          <Upload className="w-5 h-5 text-[#4CC9F0]" /> UPLOAD CSV DATASET FILE
        </h3>
        <p className="text-xs text-[#8B8B93]">
          Expected headers: <code className="text-[#C7FF3D]">product_id, product_name, category, brand, price, review_id, review_text, rating, review_date, verified_purchase</code>.
        </p>

        <form onSubmit={handleCsvUploadSubmit} className="flex flex-col sm:flex-row items-center gap-4">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setCsvFile(e.target.files[0])}
            className="block w-full text-xs text-[#8B8B93] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0B0B0D] file:text-[#C7FF3D] cursor-pointer"
          />

          <button
            type="submit"
            disabled={!csvFile || uploading}
            className="btn-lime px-5 py-2.5 rounded font-mono text-xs font-bold uppercase whitespace-nowrap"
          >
            {uploading ? 'PROCESSING...' : 'UPLOAD CSV DATASET'}
          </button>
        </form>

        {uploadStatus && (
          <div className={`p-3 rounded text-xs font-bold flex items-center gap-2 ${
            uploadStatus.type === 'success' ? 'bg-[#C7FF3D]/10 text-[#C7FF3D] border border-[#C7FF3D]' : 'bg-[#FF5C5C]/10 text-[#FF5C5C] border border-[#FF5C5C]'
          }`}>
            {uploadStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{uploadStatus.message}</span>
          </div>
        )}
      </div>

      {/* Model Benchmark & Selection */}
      <div className="editorial-card p-6 rounded space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-display text-lg font-bold text-[#F5F2EA] uppercase flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#7C3AED]" /> SENTIMENT MODEL BENCHMARK & SELECTION
          </h3>
          <span className="text-xs text-[#8B8B93]">ACTIVE MODEL: <strong className="text-[#C7FF3D]">{activeModel}</strong></span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#25252B] text-[#8B8B93]">
                <th className="py-2 px-3">MODEL NAME</th>
                <th className="py-2 px-3">ACCURACY</th>
                <th className="py-2 px-3">PRECISION</th>
                <th className="py-2 px-3">RECALL</th>
                <th className="py-2 px-3">F1 SCORE</th>
                <th className="py-2 px-3">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#25252B]">
              {modelsData?.metrics?.map((m) => {
                const isActive = m.model_name === activeModel;
                return (
                  <tr key={m.model_name}>
                    <td className="py-3 px-3 font-bold text-[#F5F2EA]">
                      {m.model_name}
                      {isActive && <span className="ml-2 px-2 py-0.5 bg-[#C7FF3D] text-[#0B0B0D] font-mono text-[9px] rounded font-bold">ACTIVE</span>}
                    </td>
                    <td className="py-3 px-3 text-[#C7FF3D]">{(m.accuracy * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 text-[#4CC9F0]">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 text-[#7C3AED]">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3 text-[#F5F2EA] font-bold">{(m.f1_score * 100).toFixed(1)}%</td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleSelectActiveModel(m.model_name)}
                        disabled={isActive}
                        className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                          isActive
                            ? 'bg-[#25252B] text-[#8B8B93]'
                            : 'bg-[#C7FF3D] text-[#0B0B0D] hover:bg-[#d6ff66]'
                        }`}
                      >
                        {isActive ? 'SELECTED' : 'SET ACTIVE'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
