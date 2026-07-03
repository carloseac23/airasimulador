import React from 'react';
import { Users, BarChart3, TrendingUp, CheckCircle, Clock, AlertTriangle, ArrowLeft, Headset } from 'lucide-react';

interface Props {
  onBackToAgent: () => void;
}

export default function AdminDashboard({ onBackToAgent }: Props) {
  // Mock Data
  const recentSimulations = [
    { id: 'sim-001', agent: 'María González', scenario: 'LATAM Airlines: Reclamo de Asientos Separados', score: 88, date: 'Hace 10 min', status: 'Aprobado' },
    { id: 'sim-002', agent: 'Juan Pérez', scenario: 'Vuelo Cancelado por Clima', score: 65, date: 'Hace 45 min', status: 'Requiere Refuerzo' },
    { id: 'sim-003', agent: 'Camila Rojas', scenario: 'Equipaje Dañado (Black Signature)', score: 92, date: 'Hace 2 horas', status: 'Aprobado' },
    { id: 'sim-004', agent: 'Luis Silva', scenario: 'LATAM Airlines: Reclamo de Asientos Separados', score: 78, date: 'Hace 3 horas', status: 'Aprobado' },
    { id: 'sim-005', agent: 'Ana Martínez', scenario: 'Cambio de Vuelo Involuntario', score: 55, date: 'Hace 5 horas', status: 'Requiere Refuerzo' },
  ];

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
          <span className="text-[10px] uppercase font-bold tracking-wider border border-purple-200 text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
            Admin Panel
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={onBackToAgent}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition"
          >
            <ArrowLeft size={16} />
            Volver a Vista Agente
          </button>
          
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <div className="text-right flex flex-col justify-center">
              <div className="text-sm font-bold text-gray-900 leading-tight">Admin LATAM</div>
              <div className="text-[10px] font-semibold text-red-600 uppercase tracking-wide flex items-center justify-end gap-1">
                L&D Manager
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
              AD
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto p-6 md:p-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Panel de Administración (L&D)</h2>
            <p className="text-sm text-gray-500">Métricas globales y resultados de simulaciones en tiempo real.</p>
          </div>
          <div className="flex gap-2">
            <button className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:bg-gray-50">
              Exportar Reporte
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Promedio Global</h3>
              <BarChart3 className="text-blue-500" size={20} />
            </div>
            <div className="text-3xl font-bold text-gray-900">76%</div>
            <p className="text-xs text-green-600 font-medium flex items-center gap-1 mt-1">
              <TrendingUp size={12} /> +2.4% vs mes anterior
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Simulaciones Realizadas</h3>
              <CheckCircle className="text-green-500" size={20} />
            </div>
            <div className="text-3xl font-bold text-gray-900">1,284</div>
            <p className="text-xs text-gray-500 mt-1">Este mes</p>
          </div>
          
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Agentes Activos</h3>
              <Users className="text-purple-500" size={20} />
            </div>
            <div className="text-3xl font-bold text-gray-900">342</div>
            <p className="text-xs text-gray-500 mt-1">En los últimos 7 días</p>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-500">Tiempo Promedio</h3>
              <Clock className="text-orange-500" size={20} />
            </div>
            <div className="text-3xl font-bold text-gray-900">4m 12s</div>
            <p className="text-xs text-gray-500 mt-1">Por simulación</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Recent Simulations Table */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Simulaciones Recientes</h3>
              <a href="#" className="text-sm text-blue-600 font-medium hover:underline">Ver todas</a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 font-medium">
                  <tr>
                    <th className="px-5 py-3">Agente</th>
                    <th className="px-5 py-3">Escenario</th>
                    <th className="px-5 py-3">Puntaje</th>
                    <th className="px-5 py-3">Estado</th>
                    <th className="px-5 py-3">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentSimulations.map((sim, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-gray-900">{sim.agent}</td>
                      <td className="px-5 py-3 text-gray-600 truncate max-w-[200px]">{sim.scenario}</td>
                      <td className="px-5 py-3 font-bold">{sim.score}%</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          sim.status === 'Aprobado' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {sim.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 text-xs">{sim.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analysis Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-4">Fortalezas Comunes</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">Empatía Inicial</span>
                    <span className="font-bold">85%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">Uso de Nombre del Cliente</span>
                    <span className="font-bold">78%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <AlertTriangle size={18} className="text-orange-500" />
                Áreas de Mejora
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">Manejo de Objeciones</span>
                    <span className="font-bold">42%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '42%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">Validación de PNR</span>
                    <span className="font-bold">55%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '55%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
