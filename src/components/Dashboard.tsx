import React, { useEffect, useState } from 'react';
import { Plus, Play, User, Award, CheckCircle, TrendingUp, Activity, Search, Shield, Headset } from 'lucide-react';
import { Scenario } from '../types';

interface Props {
  onNewScenario: () => void;
  onPlayScenario: (scenario: Scenario) => void;
  onGoToAdmin: () => void;
}

export default function Dashboard({ onNewScenario, onPlayScenario, onGoToAdmin }: Props) {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/scenarios')
      .then(res => res.json())
      .then(data => {
        setScenarios(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-900 to-indigo-800 rounded-lg flex items-center justify-center shadow-inner">
              <Headset className="text-white" size={18} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-baseline gap-2">
              AIRA
              <span className="text-gray-500 text-sm font-medium hidden md:inline-block">
                (Asistente Inteligente de Respuesta y Aprendizaje)
              </span>
            </h1>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider border border-blue-200 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
            L&D Simulator
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={onGoToAdmin}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition"
          >
            <Shield size={16} />
            Panel de Admin (L&D)
          </button>
          
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <div className="text-right flex flex-col justify-center">
              <div className="text-sm font-bold text-gray-900 leading-tight">Carlos E. Araya</div>
              <div className="text-[10px] font-semibold text-red-600 uppercase tracking-wide flex items-center justify-end gap-1">
                <span className="w-2 h-2 bg-red-600 rounded-sm inline-block"></span>
                LATAM AIRLINES WORKSPACE
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#1b1464] text-white flex items-center justify-center font-bold text-sm">
              CA
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto p-6 md:p-8 space-y-6">
        
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-[#1b1464] to-[#3a2082] rounded-2xl p-8 md:p-12 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          
          <div className="relative z-10 max-w-3xl">
            <span className="inline-block px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-bold tracking-wider mb-6">
              SIMULADOR DE APRENDIZAJE IA
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
              Entrena tus Habilidades de Servicio y Negociación en Tiempo Real
            </h2>
            <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-2xl">
              Interactúa con clientes realistas impulsados por IA, afronta quejas difíciles, resuelve reservas complicadas y recibe retroalimentación inmediata sobre empatía, resolución de problemas y calidad de atención.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center shrink-0">
              <Award className="text-purple-600" size={24} />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Puntaje Promedio</div>
              <div className="text-2xl font-bold text-gray-900">N/A</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center shrink-0">
              <CheckCircle className="text-green-600" size={24} />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Casos Completados</div>
              <div className="text-2xl font-bold text-gray-900">0</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
              <TrendingUp className="text-red-500" size={24} />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Puntaje Máximo</div>
              <div className="text-2xl font-bold text-gray-900">N/A</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
              <Activity className="text-blue-500" size={24} />
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Casos Disponibles</div>
              <div className="text-2xl font-bold text-gray-900">{scenarios.length}</div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-12 gap-8 pt-4">
          
          {/* Left Column - Scenarios List */}
          <div className="md:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Escenarios de Role-Play</h3>
                <p className="text-sm text-gray-500">Selecciona una situación para iniciar tu práctica.</p>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Buscar caso..." 
                  className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1b1464]"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {scenarios.map(scenario => (
                  <div key={scenario.id} className="bg-white border border-gray-200 rounded-xl p-5 flex gap-6 hover:shadow-md transition-shadow">
                    
                    <div className="hidden sm:block w-24 h-24 bg-slate-100 rounded-lg shrink-0 flex items-center justify-center relative overflow-hidden">
                      {scenario.customerImageUrl ? (
                        <img src={scenario.customerImageUrl} alt={scenario.customerName} className="w-full h-full object-cover" />
                      ) : (
                        <User size={40} className="text-gray-300" />
                      )}
                      <div className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-purple-200 text-purple-700 bg-purple-50">
                            Oficial
                          </span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-orange-200 text-orange-700 bg-orange-50">
                            Desafío Alto
                          </span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-gray-800 text-white bg-gray-900">
                            LATAM Pass {scenario.latamPassCategory}
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 mb-1">{scenario.title}</h4>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">
                          {scenario.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1.5">
                            <User size={14} /> Cliente: <strong className="text-gray-700">{scenario.customerName}</strong>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <User size={14} /> Tu rol: <strong className="text-gray-700">Ejecutivo LATAM</strong>
                          </div>
                        </div>
                        <button
                          onClick={() => onPlayScenario(scenario)}
                          className="flex items-center gap-2 bg-[#1b1464] hover:bg-[#140e4a] text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                        >
                          <Play size={16} fill="currentColor" />
                          Iniciar Simulador
                        </button>
                      </div>
                    </div>

                  </div>
                ))}

                {scenarios.length === 0 && (
                  <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500 text-sm">No hay escenarios disponibles.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="md:col-span-4 space-y-6">
            
            {/* Create Case Card */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                <Plus className="text-blue-600" size={24} />
              </div>
              <h4 className="text-base font-bold text-gray-900 mb-1">¿Quieres practicar algo diferente?</h4>
              <p className="text-sm text-gray-500 mb-6">Define tu propia situación de aprendizaje.</p>
              
              <button
                onClick={onNewScenario}
                className="w-full bg-[#E8114B] hover:bg-red-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition"
              >
                <Plus size={18} />
                Crear Caso con IA
              </button>
            </div>

            {/* History Card */}
            <div>
              <h4 className="text-sm font-bold text-gray-900 mb-4 px-1">Historial Reciente</h4>
              <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="border border-dashed border-gray-300 rounded-lg p-6 w-full">
                  <p className="text-sm text-gray-400">
                    Aún no has realizado simulaciones. Tus reportes y calificaciones aparecerán aquí.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
