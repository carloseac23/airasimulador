import React from 'react';
import { Award, CheckCircle, XCircle, AlertTriangle, ArrowRight, Activity } from 'lucide-react';

interface EvaluationResult {
  finalScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

interface Props {
  result: EvaluationResult | null;
  onClose: () => void;
  loading: boolean;
}

export default function EvaluationModal({ result, onClose, loading }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#1b1464] text-white p-6 text-center shrink-0">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
            {loading ? (
              <Activity className="w-8 h-8 text-blue-300 animate-pulse" />
            ) : (
              <Award className="w-8 h-8 text-yellow-400" />
            )}
          </div>
          <h2 className="text-2xl font-bold mb-1">
            {loading ? 'Generando Evaluación...' : 'Resultados de la Simulación'}
          </h2>
          <p className="text-blue-200 text-sm">
            {loading ? 'El AI Tutor está analizando tu desempeño' : 'Evaluación basada en la rúbrica L&D'}
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
              <div className="w-10 h-10 border-4 border-blue-200 border-t-[#1b1464] rounded-full animate-spin"></div>
              <p className="text-gray-500 font-medium">Analizando transcripción y muletillas...</p>
            </div>
          ) : result ? (
            <div className="space-y-8">
              {/* Score card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center gap-6">
                <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                    <circle 
                      cx="50" cy="50" r="45" fill="none" 
                      stroke={result.finalScore >= 80 ? '#10b981' : result.finalScore >= 60 ? '#f59e0b' : '#ef4444'} 
                      strokeWidth="10" 
                      strokeDasharray={`${result.finalScore * 2.827} 282.7`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-slate-800">{result.finalScore}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Score</span>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">Feedback General</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{result.feedback}</p>
                </div>
              </div>

              {/* Strengths & Improvements */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
                  <h4 className="font-bold text-emerald-800 flex items-center gap-2 mb-4">
                    <CheckCircle size={18} className="text-emerald-500" />
                    Puntos Fuertes
                  </h4>
                  <ul className="space-y-3">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-emerald-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                  <h4 className="font-bold text-orange-800 flex items-center gap-2 mb-4">
                    <AlertTriangle size={18} className="text-orange-500" />
                    Áreas de Mejora
                  </h4>
                  <ul className="space-y-3">
                    {result.improvements.map((s, i) => (
                      <li key={i} className="text-sm text-orange-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0"></span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-12">No se pudo generar la evaluación.</div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-white border-t border-slate-100 shrink-0">
          <button 
            onClick={onClose}
            disabled={loading}
            className="w-full py-3.5 bg-[#1b1464] hover:bg-blue-900 text-white rounded-xl font-bold transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            Volver al Dashboard <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
