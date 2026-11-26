import { supabase } from './supabaseClient';
import { RoutineSubmission } from '../types/rutinas';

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

export async function saveRoutineSubmissionToSupabase(submission: RoutineSubmission): Promise<RoutineSubmission> {
  try {
    // 1. Upload odometer photo to storage
    let kmFotoUrl = submission.odometerPhotoUrl;
    if (kmFotoUrl && kmFotoUrl.startsWith('data:')) {
      kmFotoUrl = await uploadBase64ToSupabaseStorage(kmFotoUrl, `odometer_${submission.placa}`);
    }

    // 2. Upload per-item photos to storage
    const updatedResponses = { ...submission.responses };
    for (const itemId of Object.keys(updatedResponses)) {
      const resp = updatedResponses[itemId];
      if (resp.itemPhotoUrl && resp.itemPhotoUrl.startsWith('data:')) {
        resp.itemPhotoUrl = await uploadBase64ToSupabaseStorage(resp.itemPhotoUrl, `item_${itemId}`);
      }
    }

    // 3. Upload signature to storage
    let firmaUrl = submission.signatureUrl;
    if (firmaUrl && firmaUrl.startsWith('data:')) {
      firmaUrl = await uploadBase64ToSupabaseStorage(firmaUrl, `signature_${submission.placa}`);
    }

    // 4. Prepare row payload for 'rutinas_preventivas' table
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
      console.warn('Supabase insert warning, saving to localStorage fallback:', error.message);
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

    // 5. Invoke Edge Function to send email report PDF to the three recipients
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
      // Mark correo_enviado = true
      await supabase
        .from('rutinas_preventivas')
        .update({ correo_enviado: true })
        .eq('id', data.id);
      
      savedRecord.correoEnviado = true;
    } catch (edgeErr) {
      console.warn('Edge function email trigger warning (routine saved successfully):', edgeErr);
    }

    return savedRecord;
  } catch (err) {
    console.warn('Using local storage fallback due to Supabase network/auth:', err);
    // Local storage fallback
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
    console.warn('Fetching from localStorage fallback:', err);
    const localKey = 'flota_gerenciaBQ_routine_submissions_v1';
    return JSON.parse(localStorage.getItem(localKey) || '[]');
  }
}
