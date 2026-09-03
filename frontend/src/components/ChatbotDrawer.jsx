import React, { useState } from 'react';
import { X, Send, Sparkles, Terminal, ArrowRight } from 'lucide-react';
import { chatWithAssistant } from '../services/api';

export default function ChatbotDrawer({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "REVIEWIQ INTEL ASSISTANT READY.\nI analyze review datasets to give straightforward answers without brand bias.",
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const quickActions = [
    "Best under ₹40K",
    "Compare top models",
    "Why #1?",
    "Show complaints"
  ];

  const handleSend = async (textToSend) => {
    const queryText = textToSend || input;
    if (!queryText.trim() || loading) return;

    const userMsg = { sender: 'user', text: queryText };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await chatWithAssistant(queryText);
      const data = res.data;
      
      const botMsg = {
        sender: 'bot',
        text: data.response,
        sources: data.data_sources_used || []
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: "ERROR CONNECTING TO REVIEWIQ DATASET INTELLIGENCE ENGINE.",
          sources: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm h-[520px] bg-[#0B0B0D] border border-[#C7FF3D]/60 rounded p-4 flex flex-col shadow-2xl font-mono text-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#25252B] pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#C7FF3D] animate-ping" />
          <span className="font-bold text-[#F5F2EA] uppercase tracking-wider text-[11px]">
            [SHOPPING COMPANION]
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-[#8B8B93] hover:text-[#F5F2EA] p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded border text-[11px] leading-relaxed ${
              m.sender === 'user'
                ? 'bg-[#121216] border-[#C7FF3D] text-[#C7FF3D] font-bold text-right ml-6'
                : 'bg-[#121216] border-[#25252B] text-[#F5F2EA]'
            }`}
          >
            <div className="whitespace-pre-line">{m.text}</div>
            {m.sources && m.sources.length > 0 && (
              <div className="mt-2 pt-1 border-t border-[#25252B] text-[9px] text-[#8B8B93]">
                SOURCES: {m.sources.join(', ')}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="p-2 text-[#C7FF3D] font-mono text-[10px] animate-pulse">
            &gt; QUERYING REVIEWIQ KNOWLEDGE STORE...
          </div>
        )}
      </div>

      {/* Quick Action Chips */}
      <div className="py-2 flex flex-wrap gap-1.5 border-t border-[#25252B] my-2">
        {quickActions.map((act, i) => (
          <button
            key={i}
            onClick={() => handleSend(act)}
            className="px-2.5 py-1 rounded bg-[#121216] border border-[#25252B] hover:border-[#C7FF3D] text-[10px] font-bold uppercase text-[#8B8B93] hover:text-[#C7FF3D] transition-colors"
          >
            {act}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        className="flex items-center gap-2 pt-1"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask intel question..."
          className="flex-1 py-2 px-3 bg-[#121216] border border-[#25252B] text-xs text-[#F5F2EA] placeholder-[#8B8B93] focus:outline-none focus:border-[#C7FF3D]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2 bg-[#C7FF3D] text-[#0B0B0D] font-bold rounded hover:bg-[#d6ff66] transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
