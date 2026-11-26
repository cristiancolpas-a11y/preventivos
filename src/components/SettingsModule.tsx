import React, { useState, useEffect } from 'react';
import { 
  fetchTalleresRaw, 
  addTaller, 
  deleteTaller, 
  fetchPlacasRaw, 
  addPlaca, 
  deletePlaca 
} from '../services/supabaseService';
import { CD_LIST } from '../data/rutinasData';
import { CentroDistribucion } from '../types/rutinas';
import { Trash2, Plus, Wrench, Truck, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'talleres' | 'placas'>('talleres');
  
  // Talleres state
  const [talleres, setTalleres] = useState<any[]>([]);
  const [newTallerName, setNewTallerName] = useState('');
  
  // Placas state
  const [placas, setPlacas] = useState<any[]>([]);
  const [newPlacaText, setNewPlacaText] = useState('');
  const [newPlacaCd, setNewPlacaCd] = useState<CentroDistribucion>('DC La Arenosa');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const tData = await fetchTalleresRaw();
      setTalleres(tData);
      const pData = await fetchPlacasRaw();
      setPlacas(pData);
    } catch (err) {
      console.error('Error loading settings data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddTaller = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!newTallerName.trim()) {
      setErrorMsg('El nombre del taller es obligatorio.');
      return;
    }
    try {
      await addTaller(newTallerName.trim());
      setNewTallerName('');
      setSuccessMsg('Taller agregado con éxito.');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al agregar taller (puede que ya exista).');
    }
  };

  const handleDeleteTaller = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar este taller?')) return;
    try {
      await deleteTaller(id);
      setSuccessMsg('Taller eliminado.');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al eliminar taller.');
    }
  };

  const handleAddPlaca = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!newPlacaText.trim() || newPlacaText.trim().length < 3) {
      setErrorMsg('Ingrese una placa válida.');
      return;
    }
    try {
      await addPlaca(newPlacaText.trim(), newPlacaCd);
      setNewPlacaText('');
      setSuccessMsg('Placa agregada con éxito.');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al agregar placa (puede que ya exista).');
    }
  };

  const handleDeletePlaca = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar esta placa?')) return;
    try {
      await deletePlaca(id);
      setSuccessMsg('Placa eliminada.');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al eliminar placa.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      <div className="bg-[#0D2B4E] text-white rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight">Configuración del Sistema</h1>
        <p className="text-slate-300 text-sm">Gestión de talleres y base de placas de la flota.</p>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          type="button"
          onClick={() => { setActiveTab('talleres'); setErrorMsg(null); setSuccessMsg(null); }}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'talleres'
              ? 'border-[#0D2B4E] text-[#0D2B4E]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wrench className="w-4 h-4" /> Talleres ({talleres.length})
        </button>

        <button
          type="button"
          onClick={() => { setActiveTab('placas'); setErrorMsg(null); setSuccessMsg(null); }}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'placas'
              ? 'border-[#0D2B4E] text-[#0D2B4E]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Truck className="w-4 h-4" /> Placas de Flota ({placas.length})
        </button>
      </div>

      {/* Tab Content: Talleres */}
      {activeTab === 'talleres' && (
        <div className="space-y-6">
          <form onSubmit={handleAddTaller} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 space-y-1.5 w-full">
              <label className="block text-sm font-bold text-[#0F1B2A]">Nombre del Nuevo Taller</label>
              <input
                type="text"
                value={newTallerName}
                onChange={(e) => setNewTallerName(e.target.value.toUpperCase())}
                placeholder="EJ. TALLER MECÁNICO NORTE"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium uppercase focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="bg-[#0D2B4E] hover:bg-blue-900 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors inline-flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <Plus className="w-4 h-4" /> Agregar Taller
            </button>
          </form>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 font-bold text-xs uppercase tracking-wider text-slate-600">
              Listado de Talleres Registrados
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {talleres.map(t => (
                <div key={t.id} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50 text-sm">
                  <span className="font-semibold text-[#0F1B2A]">{t.nombre}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTaller(t.id)}
                    className="text-red-600 hover:text-red-800 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    title="Eliminar taller"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Placas */}
      {activeTab === 'placas' && (
        <div className="space-y-6">
          <form onSubmit={handleAddPlaca} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#0F1B2A]">Placa</label>
              <input
                type="text"
                value={newPlacaText}
                onChange={(e) => setNewPlacaText(e.target.value.toUpperCase())}
                placeholder="ABC123"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono font-bold uppercase focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#0F1B2A]">Centro de Distribución (CD)</label>
              <select
                value={newPlacaCd}
                onChange={(e) => setNewPlacaCd(e.target.value as CentroDistribucion)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none"
              >
                {CD_LIST.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <button
                type="submit"
                className="bg-[#0D2B4E] hover:bg-blue-900 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors inline-flex items-center gap-2 w-full justify-center"
              >
                <Plus className="w-4 h-4" /> Agregar Placa
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 font-bold text-xs uppercase tracking-wider text-slate-600">
              Listado de Placas de la Flota ({placas.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {placas.map(p => (
                <div key={p.id} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50 text-sm">
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-[#0D2B4E]">{p.placa}</span>
                    <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded">{p.cd || 'Sin CD'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePlaca(p.id)}
                    className="text-red-600 hover:text-red-800 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    title="Eliminar placa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
