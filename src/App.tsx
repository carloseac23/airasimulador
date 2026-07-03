import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ScenarioForm from './components/ScenarioForm';
import RoleplayArena from './components/RoleplayArena';
import AdminDashboard from './components/AdminDashboard';
import { Scenario } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'create' | 'arena' | 'admin'>('dashboard');
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);

  const handlePlay = (scenario: Scenario) => {
    // Unlock Speech Synthesis on user gesture
    if (window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance('');
      utterance.volume = 0;
      window.speechSynthesis.speak(utterance);
    }
    setSelectedScenario(scenario);
    setCurrentView('arena');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {currentView === 'dashboard' && (
        <Dashboard 
          onNewScenario={() => setCurrentView('create')} 
          onPlayScenario={handlePlay}
          onGoToAdmin={() => setCurrentView('admin')}
        />
      )}
      
      {currentView === 'admin' && (
        <AdminDashboard onBackToAgent={() => setCurrentView('dashboard')} />
      )}
      
      {currentView === 'create' && (
        <ScenarioForm 
          onBack={() => setCurrentView('dashboard')}
          onSaved={() => setCurrentView('dashboard')}
        />
      )}

      {currentView === 'arena' && selectedScenario && (
        <RoleplayArena 
          scenario={selectedScenario}
          onExit={() => setCurrentView('dashboard')}
        />
      )}
    </div>
  );
}
