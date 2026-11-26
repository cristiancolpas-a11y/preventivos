export type RoutineId = 'rutina_1' | 'rutina_2' | 'rutina_3' | 'rutina_4';

export type CentroDistribucion = 'DC La Arenosa' | 'DC Galapa';

export type FrecuenciaKm = '5.000 km' | '8.000 km' | '10.000 km' | '20.000 km';

export type ItemStatus = 'OK' | 'FAIL' | 'NA';

export interface ChecklistItem {
  id: string;
  category: string;
  name: string;
  note?: string;
  activeFrequencies?: FrecuenciaKm[];
}

export interface RoutineCategory {
  name: string;
  items: ChecklistItem[];
}

export interface RoutineDefinition {
  id: RoutineId;
  title: string;
  subtitle: string;
  description: string;
  categories: RoutineCategory[];
}

export interface ItemResponse {
  itemId: string;
  itemName: string;
  category: string;
  status: ItemStatus;
  noveltyDescription?: string;
  itemPhotoUrl?: string;
}

export interface RoutineSubmission {
  id?: string;
  creado_en?: string;
  routineId: RoutineId;
  routineNum: number; // 1, 2, 3, 4
  routineTitle: string;
  cd: CentroDistribucion;
  placa: string;
  frecuencia: FrecuenciaKm;
  taller: string;
  tallerCustom?: string;
  kilometraje: number;
  odometerPhotoUrl: string; // km_foto_url
  notasGenerales: string;   // notas
  inspectorName?: string;
  fecha: string;
  responses: Record<string, ItemResponse>; // respuestas (stored as jsonb)
  signatureUrl?: string; // firma_url
  pdfUrl?: string;       // pdf_url
  correoEnviado?: boolean; // correo_enviado
  syncedWithSheet?: boolean;
}
