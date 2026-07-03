import React, { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Scenario } from '../types';

interface Props {
  onBack: () => void;
  onSaved: () => void;
}

export default function ScenarioForm({ onBack, onSaved }: Props) {
  const [formData, setFormData] = useState({
    title: '',
    customerName: '',
    description: '',
    learningObjectives: '',
    latamPassCategory: 'LATAM',
    mandatoryWords: '',
    forbiddenWords: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const scenarioData = {
      ...formData,
      mandatoryWords: formData.mandatoryWords.split(',').map(w => w.trim()).filter(Boolean),
      forbiddenWords: formData.forbiddenWords.split(',').map(w => w.trim()).filter(Boolean),
    };

    try {
      await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scenarioData)
      });
      onSaved();
    } catch (error) {
      console.error('Error saving scenario:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 shrink-0">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-[#1b1464] transition font-medium">
          <ArrowLeft size={18} />
          Volver al Dashboard
        </button>
      </header>

      <div className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-[#1b1464] mb-6">Crear Nuevo Escenario</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Título del Caso</label>
                  <input
                    required
                    type="text"
                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-[#E8114B] focus:border-[#E8114B] outline-none transition"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    placeholder="Ej. Reclamo de Asientos Separados"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Nombre del Cliente</label>
                  <input
                    required
                    type="text"
                    className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-[#E8114B] focus:border-[#E8114B] outline-none transition"
                    value={formData.customerName}
                    onChange={e => setFormData({...formData, customerName: e.target.value})}
                    placeholder="Ej. Felipe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Categoría LATAM Pass</label>
                <select
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-[#E8114B] focus:border-[#E8114B] outline-none bg-white transition"
                  value={formData.latamPassCategory}
                  onChange={e => setFormData({...formData, latamPassCategory: e.target.value})}
                >
                  <option value="Black Signature">Black Signature</option>
                  <option value="Black">Black</option>
                  <option value="Platinum">Platinum</option>
                  <option value="Gold Plus">Gold Plus</option>
                  <option value="Gold">Gold</option>
                  <option value="LATAM">LATAM</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Contexto de la Situación</label>
                <textarea
                  required
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-[#E8114B] focus:border-[#E8114B] outline-none transition resize-none"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe la situación del cliente..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Objetivos de Aprendizaje</label>
                <textarea
                  required
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-[#E8114B] focus:border-[#E8114B] outline-none transition resize-none"
                  value={formData.learningObjectives}
                  onChange={e => setFormData({...formData, learningObjectives: e.target.value})}
                  placeholder="¿Qué debería lograr el ejecutivo?"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div>
                  <label className="block text-sm font-bold text-emerald-700 mb-2">Palabras Obligatorias (separadas por coma)</label>
                  <input
                    type="text"
                    placeholder="Disculpe, Solución, Alternativa"
                    className="w-full border border-emerald-200 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                    value={formData.mandatoryWords}
                    onChange={e => setFormData({...formData, mandatoryWords: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-red-700 mb-2">Palabras Prohibidas (separadas por coma)</label>
                  <input
                    type="text"
                    placeholder="Imposible, No sé, Culpa"
                    className="w-full border border-red-200 rounded-lg p-2.5 focus:ring-2 focus:ring-red-500 outline-none transition"
                    value={formData.forbiddenWords}
                    onChange={e => setFormData({...formData, forbiddenWords: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-6 flex justify-end border-t border-gray-100">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-[#E8114B] hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition shadow-sm"
                >
                  <Save size={18} />
                  Crear Caso
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
