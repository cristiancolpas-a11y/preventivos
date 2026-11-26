import React, { useState } from 'react';
import { RoutineSubmission, ItemStatus } from '../types/rutinas';
import { 
  Search, 
  Filter, 
  FileText, 
  Printer, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  Truck, 
  Building2, 
  Calendar, 
  Gauge, 
  Wrench, 
  X, 
  Download,
  AlertTriangle
} from 'lucide-react';

interface HistoryModuleProps {
  submissions: RoutineSubmission[];
  onDeleteSubmission: (id: string) => void;
}

export const HistoryModule: React.FC<HistoryModuleProps> = ({ submissions, onDeleteSubmission }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRoutine, setFilterRoutine] = useState<string>('all');
  const [filterCd, setFilterCd] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<RoutineSubmission | null>(null);

  const filtered = submissions.filter(sub => {
    const matchSearch = 
      sub.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sub.id && sub.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      sub.taller.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.cd.toLowerCase().includes(searchTerm.toLowerCase());

    const matchRoutine = filterRoutine === 'all' || sub.routineId === filterRoutine;
    const matchCd = filterCd === 'all' || sub.cd === filterCd;

    return matchSearch && matchRoutine && matchCd;
  });

  const getStatusBadge = (status: ItemStatus) => {
    switch (status) {
      case 'OK':
        return <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded"><CheckCircle2 className="w-3 h-3 text-emerald-600" /> OK</span>;
      case 'FAIL':
        return <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 text-[11px] font-bold px-2 py-0.5 rounded"><XCircle className="w-3 h-3 text-red-600" /> FAIL</span>;
      case 'NA':
        return <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] font-bold px-2 py-0.5 rounded"><MinusCircle className="w-3 h-3 text-slate-500" /> N/A</span>;
    }
  };

  const exportCSV = () => {
    if (submissions.length === 0) return;
    const headers = ['ID', 'Fecha', 'Rutina', 'CD', 'Placa', 'Frecuencia', 'Taller', 'Kilometraje', 'Inspector', 'Sincronizado Sheet'];
    const rows = submissions.map(s => [
      s.id,
      new Date(s.fecha).toLocaleString(),
      s.routineTitle,
      s.cd,
      s.placa,
      s.frecuencia,
      s.taller,
      s.kilometraje,
      s.inspectorName || '',
      s.syncedWithSheet ? 'Sí' : 'No'
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `rutinas_mantenimiento_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header & Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Historial de Rutinas Preventivas</h2>
            <p className="text-xs text-slate-500">
              Consulte, filtre, imprima o exporte todas las rutinas guardadas en la flota.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              disabled={submissions.length === 0}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors shadow-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por placa, ID, taller..."
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={filterRoutine}
              onChange={(e) => setFilterRoutine(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="all">Todas las Rutinas (1 a 4)</option>
              <option value="rutina_1">Rutina 1: Lubricación, Filtros y Ref.</option>
              <option value="rutina_2">Rutina 2: Filtros, Rodamientos y Dir.</option>
              <option value="rutina_3">Rutina 3: Filtros, Engrase y Suspensión</option>
              <option value="rutina_4">Rutina 4: Sistema Eléctrico y Diagnóstico</option>
            </select>
          </div>

          <div>
            <select
              value={filterCd}
              onChange={(e) => setFilterCd(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="all">Todos los CD (La Arenosa / Galapa)</option>
              <option value="DC La Arenosa">DC La Arenosa</option>
              <option value="DC Galapa">DC Galapa</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submissions Table / Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center space-y-3">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">No se encontraron rutinas registradas</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Aún no hay formularios enviados o los filtros actuales no coinciden con ninguna rutina.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(sub => {
            const failCount = Object.values(sub.responses).filter(r => r.status === 'FAIL').length;

            return (
              <div 
                key={sub.id} 
                className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-slate-200 p-5 space-y-4 transition-all cursor-pointer flex flex-col justify-between"
                onClick={() => setSelectedSubmission(sub)}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold bg-sky-50 text-sky-700 px-2.5 py-1 rounded-full border border-sky-200">
                      {sub.id}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(sub.fecha).toLocaleDateString()} {new Date(sub.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900 text-base">{sub.routineTitle}</h4>
                      <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> {sub.cd}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block font-mono font-bold text-sm bg-slate-900 text-white px-3 py-1 rounded-lg">
                        {sub.placa}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl text-xs text-slate-700 border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Frecuencia:</span>
                      <span className="font-semibold text-slate-800">{sub.frecuencia}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Kilometraje:</span>
                      <span className="font-semibold font-mono text-slate-800">{sub.kilometraje.toLocaleString()} km</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Taller:</span>
                      <span className="font-medium text-slate-800 truncate block">{sub.taller}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Novedades (FAIL):</span>
                      <span className={`font-bold ${failCount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {failCount} {failCount === 1 ? 'novedad' : 'novedades'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className={`font-medium ${sub.syncedWithSheet ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {sub.syncedWithSheet ? '✓ Sincronizado Sheets' : '• Guardado local'}
                  </span>
                  <span className="text-sky-600 font-semibold hover:underline">
                    Ver detalle completo →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
              <div>
                <span className="text-xs font-mono bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded border border-sky-400/30">
                  {selectedSubmission.id}
                </span>
                <h3 className="font-bold text-lg mt-1">{selectedSubmission.routineTitle}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs"
                  title="Imprimir informe"
                >
                  <Printer className="w-4 h-4" /> Imprimir
                </button>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="text-slate-400 hover:text-white p-1.5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-sm">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 text-xs block">Centro de Distribución</span>
                  <span className="font-bold text-slate-800">{selectedSubmission.cd}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block">Placa</span>
                  <span className="font-mono font-bold text-sky-600">{selectedSubmission.placa}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block">Frecuencia</span>
                  <span className="font-bold text-slate-800">{selectedSubmission.frecuencia}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block">Kilometraje</span>
                  <span className="font-mono font-bold text-slate-800">{selectedSubmission.kilometraje.toLocaleString()} km</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Datos Generales</h4>
                <div className="text-xs text-slate-700 space-y-1 bg-white p-3.5 rounded-xl border border-slate-200">
                  <p><strong className="text-slate-500">Taller Responsable:</strong> {selectedSubmission.taller}</p>
                  <p><strong className="text-slate-500">Inspector / Mecánico:</strong> {selectedSubmission.inspectorName || 'N/D'}</p>
                  <p><strong className="text-slate-500">Fecha y Hora:</strong> {new Date(selectedSubmission.fecha).toLocaleString()}</p>
                  {selectedSubmission.notasGenerales && (
                    <p><strong className="text-slate-500">Notas Generales:</strong> {selectedSubmission.notasGenerales}</p>
                  )}
                </div>
              </div>

              {/* Checklist Responses */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Detalle del Checklist</h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {Object.values(selectedSubmission.responses).map(resp => (
                    <div key={resp.itemId} className="p-3 flex items-center justify-between gap-3 text-xs bg-white hover:bg-slate-50">
                      <div>
                        <span className="text-slate-400 font-mono text-[10px] block">{resp.category}</span>
                        <span className="font-medium text-slate-800">{resp.itemName}</span>
                        {resp.status === 'FAIL' && resp.noveltyDescription && (
                          <p className="text-red-600 font-medium mt-1">Novedad: {resp.noveltyDescription}</p>
                        )}
                      </div>
                      <div>
                        {getStatusBadge(resp.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Odometer Photo */}
              {selectedSubmission.odometerPhotoUrl && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Foto del Odómetro / Tablero</h4>
                  <div className="rounded-xl overflow-hidden border border-slate-300 bg-slate-900 p-2 inline-block">
                    <img src={selectedSubmission.odometerPhotoUrl} alt="Odómetro" className="max-h-40 rounded object-contain" />
                  </div>
                </div>
              )}

              {/* Item Photos */}
              {Object.values(selectedSubmission.responses).some(r => r.itemPhotoUrl) && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Fotos de Evidencia por Ítem</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.values(selectedSubmission.responses)
                      .filter(r => r.itemPhotoUrl)
                      .map(r => (
                        <div key={r.itemId} className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-1">
                          <span className="text-[10px] text-slate-500 truncate block font-medium">{r.itemName}</span>
                          <div className="rounded-lg overflow-hidden h-24 bg-slate-900">
                            <img src={r.itemPhotoUrl} alt={r.itemName} className="w-full h-full object-cover" />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Signature */}
              {selectedSubmission.signatureUrl && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Firma Digital del Inspector</h4>
                  <div className="bg-white rounded-xl border border-slate-300 p-3 inline-block">
                    <img src={selectedSubmission.signatureUrl} alt="Firma digital" className="h-20 object-contain" />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (confirm('¿Está seguro de eliminar este registro del historial?') && selectedSubmission.id) {
                    onDeleteSubmission(selectedSubmission.id);
                    setSelectedSubmission(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3.5 py-2 rounded-xl transition-colors font-medium"
              >
                <Trash2 className="w-4 h-4" /> Eliminar registro
              </button>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-5 py-2 rounded-xl transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
