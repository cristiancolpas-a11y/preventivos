import { supabase } from './supabaseClient';
import { RoutineSubmission } from '../types/rutinas';
import { TALLERES_LIST } from '../data/rutinasData';

export interface VehicleInfo {
  id?: string;
  placa: string;
  cd?: string;
  marca?: string;
  modelo?: string;
}

// Helper to convert base64 data url to Blob
function dataURLtoBlob(dataurl: string): Blob {
  const arr = dataurl.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

export async function uploadBase64ToSupabaseStorage(base64Data: string, pathPrefix: string): Promise<string> {
  if (!base64Data || !base64Data.startsWith('data:')) return base64Data;
  try {
    const blob = dataURLtoBlob(base64Data);
    const fileName = `${pathPrefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.jpg`;
    const filePath = `public/${fileName}`;

    const { data, error } = await supabase.storage
      .from('rutinas')
      .upload(filePath, blob, { upsert: true });

    if (error) {
      console.warn('Supabase storage upload warning (falling back to dataURL):', error.message);
      return base64Data;
    }

    const { data: publicUrlData } = supabase.storage
      .from('rutinas')
      .getPublicUrl(filePath);

    return publicUrlData?.publicUrl || base64Data;
  } catch (err) {
    console.warn('Error uploading to Supabase storage:', err);
    return base64Data;
  }
}

// --- Talleres Management ---
export async function fetchTalleres(): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from('talleres')
      .select('nombre')
      .eq('activo', true)
      .order('nombre', { ascending: true });

    if (error || !data || data.length === 0) {
      throw error || new Error('No talleres found');
    }
    return data.map((t: any) => t.nombre);
  } catch (err) {
    console.warn('Fallback to static TALLERES_LIST:', err);
    return TALLERES_LIST;
  }
}

export async function fetchTalleresRaw(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('talleres')
      .select('*')
      .order('nombre', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (err) {
    return TALLERES_LIST.map((nombre, idx) => ({ id: String(idx), nombre, activo: true }));
  }
}

export async function addTaller(nombre: string): Promise<void> {
  const { error } = await supabase
    .from('talleres')
    .insert([{ nombre: nombre.trim().toUpperCase(), activo: true }]);
  if (error) throw error;
}

export async function deleteTaller(id: string): Promise<void> {
  const { error } = await supabase
    .from('talleres')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// --- Placas Management ---
export async function fetchPlacasRaw(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('placas')
      .select('*')
      .order('placa', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (err) {
    return [];
  }
}

export async function fetchVehiclesFromSheet(): Promise<VehicleInfo[]> {
  try {
    const { data, error } = await supabase
      .from('placas')
      .select('*')
      .eq('activo', true)
      .order('placa', { ascending: true });

    if (error || !data || data.length === 0) {
      throw error || new Error('No placas found in Supabase');
    }

    return data.map((p: any) => ({
      id: p.id,
      placa: p.placa.toUpperCase(),
      cd: p.cd || ''
    }));
  } catch (err) {
    console.warn('Fallback vehicles list:', err);
    return [
      { placa: 'ABC123', cd: 'DC La Arenosa' },
      { placa: 'XYZ789', cd: 'DC Galapa' },
      { placa: 'DEF456', cd: 'DC La Arenosa' },
      { placa: 'GHI012', cd: 'DC Galapa' }
    ];
  }
}

export async function addPlaca(placa: string, cd?: string): Promise<void> {
  const { error } = await supabase
    .from('placas')
    .insert([{ placa: placa.trim().toUpperCase(), cd: cd || '', activo: true }]);
  if (error) throw error;
}

export async function deletePlaca(id: string): Promise<void> {
  const { error } = await supabase
    .from('placas')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// --- Submissions & PDF/Email ---
export async function saveRoutineSubmissionToSupabase(submission: RoutineSubmission): Promise<RoutineSubmission> {
  try {
    let kmFotoUrl = submission.odometerPhotoUrl;
    if (kmFotoUrl && kmFotoUrl.startsWith('data:')) {
      kmFotoUrl = await uploadBase64ToSupabaseStorage(kmFotoUrl, `odometer_${submission.placa}`);
    }

    const updatedResponses = { ...submission.responses };
    for (const itemId of Object.keys(updatedResponses)) {
      const resp = updatedResponses[itemId];
      if (resp.itemPhotoUrl && resp.itemPhotoUrl.startsWith('data:')) {
        resp.itemPhotoUrl = await uploadBase64ToSupabaseStorage(resp.itemPhotoUrl, `item_${itemId}`);
      }
    }

    let firmaUrl = submission.signatureUrl;
    if (firmaUrl && firmaUrl.startsWith('data:')) {
      firmaUrl = await uploadBase64ToSupabaseStorage(firmaUrl, `signature_${submission.placa}`);
    }

    const rowPayload = {
      rutina_num: submission.routineNum,
      cd: submission.cd,
      placa: submission.placa,
      frecuencia: submission.frecuencia,
      taller: submission.taller,
      kilometraje: submission.kilometraje,
      km_foto_url: kmFotoUrl,
      notas: submission.notasGenerales,
      firma_url: firmaUrl,
      respuestas: updatedResponses,
      pdf_url: submission.pdfUrl || '',
      correo_enviado: false
    };

    const { data, error } = await supabase
      .from('rutinas_preventivas')
      .insert([rowPayload])
      .select()
      .single();

    if (error) {
      throw error;
    }

    const savedRecord: RoutineSubmission = {
      ...submission,
      id: data?.id || submission.id,
      creado_en: data?.creado_en || new Date().toISOString(),
      odometerPhotoUrl: kmFotoUrl,
      signatureUrl: firmaUrl,
      responses: updatedResponses,
      correoEnviado: data?.correo_enviado || false
    };

    try {
      await supabase.functions.invoke('enviar-rutina', {
        body: { 
          record: savedRecord, 
          recipients: [
            'edgar.arrieta@ab-inbev.com',
            'fernando.guzmanA-ext@ab-inbev.com',
            'cristian.colpas@logisticos.co'
          ] 
        }
      });
      await supabase
        .from('rutinas_preventivas')
        .update({ correo_enviado: true })
        .eq('id', data.id);
      
      savedRecord.correoEnviado = true;
    } catch (edgeErr) {
      console.warn('Edge function email trigger warning:', edgeErr);
    }

    return savedRecord;
  } catch (err) {
    console.warn('Using local storage fallback:', err);
    const localKey = 'flota_gerenciaBQ_routine_submissions_v1';
    const existing = JSON.parse(localStorage.getItem(localKey) || '[]');
    const fallbackRecord: RoutineSubmission = {
      ...submission,
      id: submission.id || `RUT-${Date.now().toString().slice(-6)}`,
      creado_en: new Date().toISOString(),
      correoEnviado: true
    };
    localStorage.setItem(localKey, JSON.stringify([fallbackRecord, ...existing]));
    return fallbackRecord;
  }
}

export async function fetchRoutineSubmissionsFromSupabase(): Promise<RoutineSubmission[]> {
  try {
    const { data, error } = await supabase
      .from('rutinas_preventivas')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error || !data || data.length === 0) {
      throw error || new Error('No remote records found');
    }

    return data.map((row: any) => ({
      id: row.id,
      creado_en: row.creado_en,
      routineId: `rutina_${row.rutina_num}` as any,
      routineNum: row.rutina_num,
      routineTitle: `RUTINA ${row.rutina_num} - Mantenimiento Preventivo`,
      cd: row.cd,
      placa: row.placa,
      frecuencia: row.frecuencia,
      taller: row.taller,
      kilometraje: row.kilometraje,
      odometerPhotoUrl: row.km_foto_url,
      notasGenerales: row.notas,
      fecha: row.creado_en,
      responses: row.respuestas || {},
      signatureUrl: row.firma_url,
      pdfUrl: row.pdf_url,
      correoEnviado: row.correo_enviado,
      syncedWithSheet: true
    }));
  } catch (err) {
    const localKey = 'flota_gerenciaBQ_routine_submissions_v1';
    return JSON.parse(localStorage.getItem(localKey) || '[]');
  }
}
