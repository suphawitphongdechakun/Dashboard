import React from 'react';
import { X, Sparkles, TrendingUp, Lightbulb, FileText } from 'lucide-react';
import { AIAnalysisResult } from '../types';

interface InsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  data: AIAnalysisResult | null;
}

export const InsightsModal: React.FC<InsightsModalProps> = ({ isOpen, onClose, isLoading, data }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
              <Sparkles size={24} className="text-yellow-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Data Insights</h2>
              <p className="text-emerald-100 text-sm">Powered by Gemini 2.5 Flash</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-white/70 hover:text-white hover:bg-white/10 rounded-full p-1 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="relative">
                <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles size={16} className="text-emerald-600 animate-pulse" />
                </div>
              </div>
              <p className="text-slate-500 font-medium animate-pulse">Analyzing paper usage patterns...</p>
            </div>
          ) : data ? (
            <div className="space-y-8">
              
              {/* Executive Summary */}
              <section>
                <div className="flex items-center gap-2 mb-3 text-emerald-800">
                  <FileText size={20} />
                  <h3 className="font-bold text-lg">Executive Summary</h3>
                </div>
                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-slate-700 leading-relaxed">
                  {data.executiveSummary}
                </div>
              </section>

              {/* Key Trends */}
              <section>
                <div className="flex items-center gap-2 mb-3 text-blue-800">
                  <TrendingUp size={20} />
                  <h3 className="font-bold text-lg">Key Trends & Observations</h3>
                </div>
                <ul className="space-y-3">
                  {data.keyTrends.map((trend, index) => (
                    <li key={index} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                        {index + 1}
                      </span>
                      <span className="text-slate-600">{trend}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Recommendations */}
              <section>
                <div className="flex items-center gap-2 mb-3 text-amber-700">
                  <Lightbulb size={20} />
                  <h3 className="font-bold text-lg">Sustainability Recommendations</h3>
                </div>
                <div className="grid gap-3">
                  {data.sustainabilityRecommendations.map((rec, index) => (
                    <div key={index} className="bg-amber-50 border border-amber-100 p-3 rounded-lg flex gap-3">
                      <div className="mt-1 text-amber-500">
                         <LeafIcon />
                      </div>
                      <p className="text-slate-700 text-sm">{rec}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400">
              Unable to load insights.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-5 py-2 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Small helper icon for recommendations
const LeafIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
  </svg>
);