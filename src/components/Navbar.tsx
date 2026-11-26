import React from 'react';
import { 
  Truck, 
  ClipboardCheck, 
  History,
  Settings
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'form' | 'history' | 'settings';
  onSelectTab: (tab: 'home' | 'history' | 'settings') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab
}) => {
  return (
    <header className="bg-[#0D2B4E] text-white shadow-md sticky top-0 z-40 border-b border-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => onSelectTab('home')}
          >
            <div className="w-10 h-10 bg-blue-800 rounded-lg flex items-center justify-center border border-blue-700">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-white">flota-gerenciaBQ</span>
                <span className="text-[10px] font-mono bg-blue-950 text-slate-300 px-2 py-0.5 rounded border border-blue-800">
                  Mtto. Preventivo
                </span>
              </div>
              <p className="text-xs text-slate-400">Control de Rutinas</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'home' || activeTab === 'form'
                  ? 'bg-blue-900 text-white shadow-sm border border-blue-700'
                  : 'text-slate-300 hover:text-white hover:bg-blue-900/50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" /> Rutinas Preventivas
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('history')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-blue-900 text-white shadow-sm border border-blue-700'
                  : 'text-slate-300 hover:text-white hover:bg-blue-900/50'
              }`}
            >
              <History className="w-4 h-4" /> Historial de Rutinas
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'settings'
                  ? 'bg-blue-900 text-white shadow-sm border border-blue-700'
                  : 'text-slate-300 hover:text-white hover:bg-blue-900/50'
              }`}
            >
              <Settings className="w-4 h-4" /> Configuración
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab bar bottom */}
      <div className="md:hidden flex items-center justify-around bg-slate-900 border-t border-blue-900 py-2.5 px-4">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === 'home' || activeTab === 'form' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" /> Rutinas
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('history')}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === 'history' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <History className="w-4 h-4" /> Historial
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
            activeTab === 'settings' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <Settings className="w-4 h-4" /> Config
        </button>
      </div>
    </header>
  );
};
