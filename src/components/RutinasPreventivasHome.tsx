import React from 'react';
import { RoutineId } from '../types/rutinas';
import { History } from 'lucide-react';

interface RutinasPreventivasHomeProps {
  onSelectRoutine: (routineId: RoutineId) => void;
  onNavigateTab: (tab: 'history') => void;
}

export const RutinasPreventivasHome: React.FC<RutinasPreventivasHomeProps> = ({
  onSelectRoutine,
  onNavigateTab
}) => {
  const routineList = [
    { id: 'rutina_1' as RoutineId, label: 'RUTINA 1' },
    { id: 'rutina_2' as RoutineId, label: 'RUTINA 2' },
    { id: 'rutina_3' as RoutineId, label: 'RUTINA 3' },
    { id: 'rutina_4' as RoutineId, label: 'RUTINA 4' }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="bg-[#0D2B4E] text-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Rutinas Preventivas</h1>
          <p className="text-slate-300 text-sm">Seleccione la rutina a diligenciar.</p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors border border-white/20"
          >
            <History className="w-4 h-4 text-[#E0A800]" /> Ver Historial de Rutinas
          </button>
        </div>
      </div>

      {/* Routine Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#0F1B2A] px-1">
          Rutinas de Mantenimiento
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {routineList.map(r => (
            <div
              key={r.id}
              onClick={() => onSelectRoutine(r.id)}
              className="bg-[#0D2B4E] hover:bg-blue-900 text-white rounded-2xl shadow-sm hover:shadow-md p-8 transition-all cursor-pointer flex flex-col items-center justify-center text-center space-y-2 border border-blue-900"
            >
              <h3 className="text-2xl font-extrabold tracking-wider font-mono text-white">
                {r.label}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
