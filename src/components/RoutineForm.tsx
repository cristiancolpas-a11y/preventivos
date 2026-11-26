import React, { useState, useEffect } from 'react';
import { 
  RoutineDefinition, 
  CentroDistribucion, 
  FrecuenciaKm, 
  ItemStatus, 
  ItemResponse, 
  RoutineSubmission 
} from '../types/rutinas';
import { CD_LIST, FREQUENCIES, TALLERES_LIST } from '../data/rutinasData';
import { fetchVehiclesFromSheet, VehicleInfo, fetchTalleres, saveRoutineSubmissionToSupabase } from '../services/supabaseService';
import { compressImage } from '../utils/imageCompressor';
import { SignatureCanvas } from './SignatureCanvas';
import { 
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  AlertTriangle, 
  Send, 
  ArrowLeft, 
  RefreshCw,
  Camera,
  ImageIcon,
  Trash2,
  Check
} from 'lucide-react';

interface RoutineFormProps {
  routine: RoutineDefinition;
  onSaveSubmission: (submission: RoutineSubmission) => void;
  onBackToHome: () => void;
}

export const RoutineForm: React.FC<RoutineFormProps> = ({
  routine,
  onSaveSubmission,
  onBackToHome
}) => {
  // Header state
  const [cd, setCd] = useState<CentroDistribucion>('DC La Arenosa');
  const [placa, setPlaca] = useState<string>('');
  const [frecuencia, setFrecuencia] = useState<FrecuenciaKm>('5.000 km');
  const [talleresList, setTalleresList] = useState<string[]>(TALLERES_LIST);
  const [taller, setTaller] = useState<string>('AUTECO');
  const [tallerCustom, setTallerCustom] = useState<string>('');
  const [kilometraje, setKilometraje] = useState<number | ''>('');
  const [odometerPhotoUrl, setOdometerPhotoUrl] = useState<string>('');
  const [isCompressingOdometer, setIsCompressingOdometer] = useState<boolean>(false);
  const [compressingItemIds, setCompressingItemIds] = useState<Record<string, boolean>>({});
  
  const [notasGenerales, setNotasGenerales] = useState<string>('');
  const [inspectorName, setInspectorName] = useState<string>('');

  // Fleet vehicles database for plate autocomplete
  const [fleetVehicles, setFleetVehicles] = useState<VehicleInfo[]>([]);
  const [showPlateSuggestions, setShowPlateSuggestions] = useState<boolean>(false);

  // Item responses state: itemId -> ItemResponse
  const [responses, setResponses] = useState<Record<string, ItemResponse>>({});

  // Signature
  const [signatureUrl, setSignatureUrl] = useState<string>('');

  // UI status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<RoutineSubmission | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load fleet vehicles and talleres on mount
  useEffect(() => {
    fetchVehiclesFromSheet().then(vehicles => {
      setFleetVehicles(vehicles);
    });
    fetchTalleres().then(tList => {
      if (tList && tList.length > 0) {
        setTalleresList(tList);
        setTaller(tList[0]);
      }
    });
  }, []);

  // Initialize or update responses when routine or frequency changes
  useEffect(() => {
    const initialResponses: Record<string, ItemResponse> = {};

    routine.categories.forEach(cat => {
      cat.items.forEach(item => {
        let isDefaultNA = false;
        if (item.activeFrequencies && item.activeFrequencies.length > 0) {
          if (!item.activeFrequencies.includes(frecuencia)) {
            isDefaultNA = true;
          }
        }

        initialResponses[item.id] = {
          itemId: item.id,
          itemName: item.name,
          category: cat.name,
          status: isDefaultNA ? 'NA' : 'OK',
          noveltyDescription: '',
          itemPhotoUrl: ''
        };
      });
    });

    setResponses(initialResponses);
  }, [routine, frecuencia]);

  // Filtered plates for autocomplete
  const filteredPlates = fleetVehicles.filter(v => 
    v.placa.toLowerCase().includes(placa.toLowerCase())
  );

  // Handle status change for an item
  const handleStatusChange = (itemId: string, status: ItemStatus) => {
    setResponses(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        status,
        noveltyDescription: status === 'FAIL' ? prev[itemId]?.noveltyDescription || '' : ''
      }
    }));
  };

  const handleNoveltyChange = (itemId: string, noveltyDescription: string) => {
    setResponses(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        noveltyDescription
      }
    }));
  };

  const handleItemPhotoUpload = async (itemId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setCompressingItemIds(prev => ({ ...prev, [itemId]: true }));

    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawDataUrl = event.target?.result as string;
      try {
        const compressed = await compressImage(rawDataUrl, 1280, 0.65);
        setResponses(prev => ({
          ...prev,
          [itemId]: {
            ...prev[itemId],
            itemPhotoUrl: compressed
          }
        }));
      } catch (err) {
        setResponses(prev => ({
          ...prev,
          [itemId]: {
            ...prev[itemId],
            itemPhotoUrl: rawDataUrl
          }
        }));
      } finally {
        setCompressingItemIds(prev => ({ ...prev, [itemId]: false }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOdometerPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressingOdometer(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawDataUrl = event.target?.result as string;
      try {
        const compressed = await compressImage(rawDataUrl, 1280, 0.65);
        setOdometerPhotoUrl(compressed);
      } catch (err) {
        setOdometerPhotoUrl(rawDataUrl);
      } finally {
        setIsCompressingOdometer(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validations
    if (!cd) {
      setErrorMsg('Seleccione el Centro de Distribución (CD).');
      return;
    }
    if (!placa || placa.trim().length < 5) {
      setErrorMsg('La placa del vehículo debe tener al menos 5 caracteres.');
      return;
    }
    if (!frecuencia) {
      setErrorMsg('Seleccione la frecuencia de mantenimiento.');
      return;
    }
    if (!taller) {
      setErrorMsg('Seleccione el Taller Responsable.');
      return;
    }
    if (taller === 'OTROS' && !tallerCustom.trim()) {
      setErrorMsg('Especifique el nombre del taller en el campo libre.');
      return;
    }
    if (kilometraje === '' || isNaN(Number(kilometraje)) || Number(kilometraje) <= 0) {
      setErrorMsg('Ingrese un kilometraje actual válido (número entero positivo).');
      return;
    }
    if (!odometerPhotoUrl) {
      setErrorMsg('La foto del odómetro / tablero es obligatoria.');
      return;
    }
    if (!signatureUrl) {
      setErrorMsg('Es obligatoria la firma digital del inspector/mecánico antes de guardar.');
      return;
    }

    setIsSubmitting(true);

    const routineNum = Number(routine.id.replace('rutina_', ''));

    const submission: RoutineSubmission = {
      routineId: routine.id,
      routineNum,
      routineTitle: `${routine.title} - ${routine.subtitle}`,
      cd,
      placa: placa.trim().toUpperCase(),
      frecuencia,
      taller: taller === 'OTROS' ? `OTROS: ${tallerCustom.trim()}` : taller,
      kilometraje: Number(kilometraje),
      odometerPhotoUrl,
      notasGenerales: notasGenerales.trim(),
      inspectorName: inspectorName.trim() || 'Inspector Autorizado',
      fecha: new Date().toISOString(),
      responses,
      signatureUrl,
      correoEnviado: false
    };

    try {
      const savedRecord = await saveRoutineSubmissionToSupabase(submission);
      onSaveSubmission(savedRecord);
      setSuccessResult(savedRecord);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg('Ocurrió un error al guardar la rutina en Supabase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Confirmation Modal / View
  if (successResult) {
    return (
      <div className="max-w-[720px] mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-6 text-center animate-in fade-in zoom-in duration-200 my-8">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <Check className="w-10 h-10 stroke-[3]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[#0F1B2A]">Informe enviado</h2>
          <p className="text-sm text-[#5A6B7A] max-w-md mx-auto">
            La rutina <span className="font-semibold text-slate-800">{routine.title}</span> para la placa <span className="font-mono font-bold text-[#0D2B4E]">{successResult.placa}</span> se guardó y el informe fue enviado por correo.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left max-w-md mx-auto space-y-2 text-sm">
          <div className="flex justify-between border-b border-slate-200 pb-2">
            <span className="text-slate-500">ID Registro:</span>
            <span className="font-mono font-bold text-slate-800">{successResult.id || 'N/A'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-200 pb-2">
            <span className="text-slate-500">Centro de Distribución:</span>
            <span className="font-medium text-slate-800">{successResult.cd}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Estado de Envío:</span>
            <span className="font-semibold text-emerald-600">✓ Guardado & Correo en proceso</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={onBackToHome}
            className="bg-[#0D2B4E] hover:bg-blue-900 text-white font-semibold px-8 py-3 rounded-xl text-sm transition-colors shadow"
          >
            Registrar otra rutina
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[720px] mx-auto pb-24">
      {/* Top Navigation Back */}
      <div className="mb-4">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0D2B4E] bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver al selector de rutinas
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-2xl flex items-center gap-3 shadow-sm animate-shake">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header Google Forms Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#0D2B4E] overflow-hidden p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-5">
            <span className="font-mono text-xs font-bold bg-blue-50 text-[#0D2B4E] px-3 py-1 rounded-full border border-blue-200">
              {routine.title}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F1B2A] tracking-tight">
              {routine.subtitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#5A6B7A] leading-relaxed">
              {routine.description}
            </p>
            <p className="text-[11px] text-red-600 font-medium pt-1">* Indica que la pregunta es obligatoria</p>
          </div>

          {/* Vertical Stack Header Fields */}
          <div className="space-y-5">
            {/* 1. Centro de Distribución */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#0F1B2A]">
                1. Centro de Distribución (CD) <span className="text-red-500">*</span>
              </label>
              <select
                value={cd}
                onChange={(e) => setCd(e.target.value as CentroDistribucion)}
                className="w-full px-4 py-3 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none transition-colors"
              >
                {CD_LIST.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* 2. Placa (Autocomplete from real fleet base) */}
            <div className="space-y-1.5 relative">
              <label className="block text-sm font-bold text-[#0F1B2A]">
                2. Placa del Vehículo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={placa}
                onChange={(e) => {
                  setPlaca(e.target.value.toUpperCase());
                  setShowPlateSuggestions(true);
                }}
                onFocus={() => setShowPlateSuggestions(true)}
                placeholder="Escriba o seleccione placa (ej. ABC123)..."
                maxLength={10}
                className="w-full px-4 py-3 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl text-sm font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none uppercase"
              />
              {showPlateSuggestions && filteredPlates.length > 0 && (
                <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {filteredPlates.map(v => (
                    <div
                      key={v.placa}
                      onClick={() => {
                        setPlaca(v.placa);
                        if (v.cd) setCd(v.cd as CentroDistribucion);
                        setShowPlateSuggestions(false);
                      }}
                      className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer flex items-center justify-between text-xs"
                    >
                      <span className="font-mono font-bold text-[#0D2B4E]">{v.placa}</span>
                      <span className="text-slate-500">{v.cd ? `(${v.cd})` : ''}</span>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[#5A6B7A]">
                Seleccione una placa válida de la base maestra de la flota.
              </p>
            </div>

            {/* 3. Frecuencia */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#0F1B2A]">
                3. Frecuencia de Mantenimiento <span className="text-red-500">*</span>
              </label>
              <select
                value={frecuencia}
                onChange={(e) => setFrecuencia(e.target.value as FrecuenciaKm)}
                className="w-full px-4 py-3 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none transition-colors"
              >
                {FREQUENCIES.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
              <p className="text-[11px] text-[#5A6B7A]">
                La frecuencia seleccionada determina qué ítems están activos; los demás se marcarán automáticamente como NA.
              </p>
            </div>

            {/* 4. Taller Responsable */}
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-[#0F1B2A]">
                4. Taller Responsable <span className="text-red-500">*</span>
              </label>
              <select
                value={taller}
                onChange={(e) => setTaller(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none transition-colors"
              >
                {talleresList.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              {taller === 'OTROS' && (
                <input
                  type="text"
                  value={tallerCustom}
                  onChange={(e) => setTallerCustom(e.target.value)}
                  placeholder="Especifique el nombre del taller..."
                  className="w-full mt-2 px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none"
                />
              )}
            </div>

            {/* 5. Kilometraje actual + Foto obligatoria (Cámara o Galería) */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="block text-sm font-bold text-[#0F1B2A]">
                5. Kilometraje Actual y Foto del Odómetro <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={kilometraje}
                onChange={(e) => setKilometraje(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Ej. 85400"
                min={1}
                className="w-full px-4 py-3 bg-slate-50 hover:bg-white border border-slate-300 rounded-xl text-sm font-mono font-semibold text-slate-900 focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none"
              />

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-600">Adjuntar foto del odómetro (Obligatorio):</span>
                <div className="grid grid-cols-2 gap-2">
                  <label className="cursor-pointer inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-blue-50 text-[#0D2B4E] border border-slate-300 hover:border-blue-300 text-xs font-semibold px-3 py-2.5 rounded-xl transition-all">
                    <Camera className="w-4 h-4 text-[#0D2B4E]" /> Tomar foto
                    <input type="file" accept="image/*" capture="environment" onChange={handleOdometerPhotoUpload} className="hidden" />
                  </label>
                  <label className="cursor-pointer inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-blue-50 text-[#0D2B4E] border border-slate-300 hover:border-blue-300 text-xs font-semibold px-3 py-2.5 rounded-xl transition-all">
                    <ImageIcon className="w-4 h-4 text-[#0D2B4E]" /> Galería
                    <input type="file" accept="image/*" onChange={handleOdometerPhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {isCompressingOdometer && (
                <div className="text-xs text-sky-600 flex items-center gap-2 animate-pulse font-medium py-1">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Comprimiendo imagen de odómetro...
                </div>
              )}

              {odometerPhotoUrl && !isCompressingOdometer && (
                <div className="relative rounded-xl overflow-hidden border border-slate-300 w-32 h-20 bg-slate-900 mt-2">
                  <img src={odometerPhotoUrl} alt="Odómetro" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setOdometerPhotoUrl('')}
                    className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded shadow text-[10px]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Checklist Sections & Item Cards */}
        {routine.categories.map((cat, catIdx) => {
          return (
            <div key={cat.name} className="space-y-4">
              {/* Section Header */}
              <div className="bg-[#0D2B4E] text-white px-6 py-4 rounded-2xl shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-white/20 text-white font-mono font-bold text-xs flex items-center justify-center">
                    {catIdx + 1}
                  </span>
                  <h2 className="font-bold text-base tracking-wide uppercase">
                    ¿A los siguientes componentes se les realizó {cat.name}?
                  </h2>
                </div>
              </div>

              {/* Items Cards */}
              <div className="space-y-3">
                {cat.items.map((item, itemIdx) => {
                  const resp = responses[item.id] || { status: 'OK', noveltyDescription: '', itemPhotoUrl: '' };
                  const isFrequencyInactive = item.activeFrequencies && !item.activeFrequencies.includes(frecuencia);
                  const isItemCompressing = compressingItemIds[item.id];

                  return (
                    <div 
                      key={item.id} 
                      className={`bg-white rounded-2xl p-5 shadow-sm border transition-all ${
                        resp.status === 'FAIL' 
                          ? 'border-red-300 bg-red-50/30' 
                          : isFrequencyInactive 
                          ? 'border-slate-200 bg-slate-50/60 opacity-80' 
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[11px] font-mono text-slate-400 block mb-0.5">Ítem {itemIdx + 1}</span>
                            <h3 className="font-semibold text-sm sm:text-base text-[#0F1B2A] leading-snug">
                              {item.name}
                            </h3>
                            {item.note && (
                              <p className="text-xs text-[#5A6B7A] italic mt-1">{item.note}</p>
                            )}
                            {isFrequencyInactive && (
                              <span className="inline-block mt-1 bg-amber-100 text-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded border border-amber-300">
                                No aplica para frecuencia {frecuencia} (Auto-NA)
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Status Radio Chips in Row */}
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'OK')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              resp.status === 'OK'
                                ? 'bg-emerald-600 text-white shadow ring-2 ring-emerald-600/30'
                                : 'bg-slate-100 hover:bg-emerald-50 text-slate-700'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" /> OK
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'FAIL')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              resp.status === 'FAIL'
                                ? 'bg-red-600 text-white shadow ring-2 ring-red-600/30 animate-pulse'
                                : 'bg-slate-100 hover:bg-red-50 text-slate-700'
                            }`}
                          >
                            <XCircle className="w-4 h-4" /> FAIL
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'NA')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              resp.status === 'NA'
                                ? 'bg-slate-700 text-white shadow ring-2 ring-slate-600/30'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <MinusCircle className="w-4 h-4" /> N/A
                          </button>
                        </div>

                        {/* Per-item photo upload when OK (Camera or Gallery) */}
                        {resp.status === 'OK' && (
                          <div className="pt-2 space-y-2">
                            <span className="text-xs font-semibold text-slate-600">Foto de evidencia (opcional):</span>
                            <div className="grid grid-cols-2 gap-2">
                              <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-blue-50 text-[#0D2B4E] border border-slate-200 text-xs font-medium px-3 py-2 rounded-lg transition-colors">
                                <Camera className="w-3.5 h-3.5 text-[#0D2B4E]" /> Tomar foto
                                <input type="file" accept="image/*" capture="environment" onChange={(e) => handleItemPhotoUpload(item.id, e)} className="hidden" />
                              </label>
                              <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-blue-50 text-[#0D2B4E] border border-slate-200 text-xs font-medium px-3 py-2 rounded-lg transition-colors">
                                <ImageIcon className="w-3.5 h-3.5 text-[#0D2B4E]" /> Galería
                                <input type="file" accept="image/*" onChange={(e) => handleItemPhotoUpload(item.id, e)} className="hidden" />
                              </label>
                            </div>

                            {isItemCompressing && (
                              <div className="text-[11px] text-sky-600 flex items-center gap-1.5 animate-pulse font-medium">
                                <RefreshCw className="w-3 h-3 animate-spin" /> Comprimiendo foto...
                              </div>
                            )}

                            {resp.itemPhotoUrl && !isItemCompressing && (
                              <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-slate-300 mt-1">
                                <img src={resp.itemPhotoUrl} alt="Evidencia ítem" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setResponses(prev => ({ ...prev, [item.id]: { ...prev[item.id], itemPhotoUrl: '' } }))}
                                  className="absolute top-0 right-0 bg-red-600 text-white p-0.5"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Novelty Input if FAIL */}
                        {resp.status === 'FAIL' && (
                          <div className="pt-2">
                            <label className="block text-xs font-bold text-red-700 mb-1">
                              Descripción de la novedad / falla <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={resp.noveltyDescription || ''}
                              onChange={(e) => handleNoveltyChange(item.id, e.target.value)}
                              placeholder="Describa brevemente la novedad..."
                              className="w-full px-3.5 py-2.5 bg-white border border-red-300 rounded-xl text-xs font-medium text-red-900 focus:ring-2 focus:ring-red-500 focus:outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Signature Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          <SignatureCanvas
            onSave={(sig) => setSignatureUrl(sig)}
            initialSignature={signatureUrl}
          />
        </div>

        {/* General Notes Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-3">
          <label className="block text-sm font-bold text-[#0F1B2A]">
            Notas / Observaciones Generales
          </label>
          <textarea
            value={notasGenerales}
            onChange={(e) => setNotasGenerales(e.target.value)}
            rows={3}
            placeholder="Comentarios adicionales sobre el mantenimiento..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-[#0D2B4E] focus:outline-none"
          />
        </div>

        {/* Submit Sticky / Bottom Button */}
        <div className="pt-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-4 px-8 bg-[#0D2B4E] hover:bg-blue-900 text-white font-bold rounded-2xl shadow-xl transition-all disabled:opacity-50 text-base flex items-center justify-center gap-3"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" /> Enviando informe...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" /> Guardar y Enviar Rutina Preventiva
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
