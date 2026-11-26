import React, { useState, useEffect } from 'react';
import { RoutineId, RoutineSubmission } from './types/rutinas';
import { ROUTINES_DATA } from './data/rutinasData';
import { Navbar } from './components/Navbar';
import { RutinasPreventivasHome } from './components/RutinasPreventivasHome';
import { RoutineForm } from './components/RoutineForm';
import { HistoryModule } from './components/HistoryModule';
import { SettingsModule } from './components/SettingsModule';
import { fetchRoutineSubmissionsFromSupabase } from './services/supabaseService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'form' | 'history' | 'settings'>('home');
  const [activeRoutineId, setActiveRoutineId] = useState<RoutineId>('rutina_1');
  const [submissions, setSubmissions] = useState<RoutineSubmission[]>([]);

  // Load submissions from Supabase on mount
  useEffect(() => {
    fetchRoutineSubmissionsFromSupabase().then(records => {
      setSubmissions(records);
    }).catch(err => {
      console.warn('Error fetching submissions from Supabase:', err);
    });
  }, []);

  const handleSaveSubmission = (newSub: RoutineSubmission) => {
    setSubmissions(prev => [newSub, ...prev]);
  };

  const handleDeleteSubmission = (id: string) => {
    setSubmissions(prev => prev.filter(s => s.id !== id));
  };

  const handleSelectRoutine = (routineId: RoutineId) => {
    setActiveRoutineId(routineId);
    setActiveTab('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentRoutineDefinition = ROUTINES_DATA[activeRoutineId] || ROUTINES_DATA.rutina_1;

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex flex-col font-sans text-[#0F1B2A] antialiased">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' && (
          <RutinasPreventivasHome
            onSelectRoutine={handleSelectRoutine}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'form' && (
          <RoutineForm
            routine={currentRoutineDefinition}
            onSaveSubmission={handleSaveSubmission}
            onBackToHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'history' && (
          <HistoryModule
            submissions={submissions}
            onDeleteSubmission={handleDeleteSubmission}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsModule />
        )}
      </main>
    </div>
  );
}
