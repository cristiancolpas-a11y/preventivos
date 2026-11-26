import { RoutineDefinition, CentroDistribucion, FrecuenciaKm } from '../types/rutinas';

export const CD_LIST: CentroDistribucion[] = [
  'DC La Arenosa',
  'DC Galapa'
];

export const FREQUENCIES: FrecuenciaKm[] = [
  '5.000 km',
  '8.000 km',
  '10.000 km',
  '20.000 km'
];

export const TALLERES_LIST: string[] = [
  'AUTECO',
  'AUTOMUNDIAL',
  'CAMION COLOMBIA',
  'COUNTRY MOTORS',
  'DIVERMOTORS',
  'GARCILLANTAS',
  'ROINCOR',
  'TECNIBENZ',
  'TODOFIBRAS',
  'TRAMICON',
  'VEHIPESA',
  'COEXITO',
  'ETM',
  'NAVISAFT',
  'NAVITRANS',
  'GLASS LAMINADO',
  'COUNTRY TRUCK',
  'ELECTRONIC SYSTEM',
  'OTROS'
];

export const ROUTINES_DATA: Record<string, RoutineDefinition> = {
  rutina_1: {
    id: 'rutina_1',
    title: 'RUTINA 1',
    subtitle: 'Lubricación, Filtros y Refrigeración',
    description: 'Mantenimiento preventivo enfocado en cambio de aceites, filtros primarios y secundarios, sistema de refrigeración, engrase general y verificación de tensión y frenos.',
    categories: [
      {
        name: 'CAMBIO',
        items: [
          { id: 'r1_c1', category: 'CAMBIO', name: 'Aceite Motor', note: 'Para los Inter MV607 se realiza cada 16 mil KM' },
          { id: 'r1_c2', category: 'CAMBIO', name: 'Filtro de aceite', note: 'Inter MV607 cada 16 mil KM' },
          { id: 'r1_c3', category: 'CAMBIO', name: 'Filtro combustible primario', note: 'Inter MV607 cada 16 mil KM' },
          { id: 'r1_c4', category: 'CAMBIO', name: 'Filtro combustible secundario o trampa de agua' }
        ]
      },
      {
        name: 'ENGRASE',
        items: [
          { id: 'r1_e1', category: 'ENGRASE', name: 'General Suspensión' },
          { id: 'r1_e2', category: 'ENGRASE', name: 'Articulaciones, Crucetas, Cardanes, Bujes y Pasadores' }
        ]
      },
      {
        name: 'LÍQUIDOS',
        items: [
          { id: 'r1_l1', category: 'LÍQUIDOS', name: 'Agua Batería' },
          { id: 'r1_l2', category: 'LÍQUIDOS', name: 'Líquido Refrigerante y LimpiaParabrisas' },
          { id: 'r1_l3', category: 'LÍQUIDOS', name: 'Aceites de dirección, Caja y Diferencial' }
        ]
      },
      {
        name: 'TENSIÓN',
        items: [
          { id: 'r1_t1', category: 'TENSIÓN', name: 'Frenos' },
          { id: 'r1_t2', category: 'TENSIÓN', name: 'Correas Motor' },
          { id: 'r1_t3', category: 'TENSIÓN', name: 'Embrague y/o calibrar varillaje', note: 'Según parámetros' }
        ]
      },
      {
        name: 'INSPECCIÓN',
        items: [
          { id: 'r1_i1', category: 'INSPECCIÓN', name: 'Filtro de aire primario y secundario' },
          { id: 'r1_i2', category: 'INSPECCIÓN', name: 'Luces Delanteras, Traseras' },
          { id: 'r1_i3', category: 'INSPECCIÓN', name: 'Luces e Indicadores de Tablero' },
          { id: 'r1_i4', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Refrigeración y la concentración de refrigerante' },
          { id: 'r1_i5', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Aceite' },
          { id: 'r1_i6', category: 'INSPECCIÓN', name: 'Sistema Admisión y Escape (Conductos y Turbo)' },
          { id: 'r1_i7', category: 'INSPECCIÓN', name: 'Terminales y Rótulas' },
          { id: 'r1_i8', category: 'INSPECCIÓN', name: 'Fugas de aire y aceites' },
          { id: 'r1_i9', category: 'INSPECCIÓN', name: 'Suspensión en General' },
          { id: 'r1_i10', category: 'INSPECCIÓN', name: 'Marcha Mínima motor' },
          { id: 'r1_i11', category: 'INSPECCIÓN', name: 'Presión y labrado llantas' }
        ]
      }
    ]
  },
  rutina_2: {
    id: 'rutina_2',
    title: 'RUTINA 2',
    subtitle: 'Filtros, Rodamientos, Chasis y Dirección',
    description: 'Mantenimiento preventivo enfocado en rodamientos de ruedas delanteras, dirección, sistemas de combustible, chasis y revisión general.',
    categories: [
      {
        name: 'CAMBIO',
        items: [
          { id: 'r2_c1', category: 'CAMBIO', name: 'Aceite Motor' },
          { id: 'r2_c2', category: 'CAMBIO', name: 'Filtro de aceite' },
          { id: 'r2_c3', category: 'CAMBIO', name: 'Filtro combustible primario' },
          { id: 'r2_c4', category: 'CAMBIO', name: 'Filtro combustible secundario o trampa de agua' },
          { id: 'r2_c5', category: 'CAMBIO', name: 'Filtro de aire primario' }
        ]
      },
      {
        name: 'ENGRASE',
        items: [
          { id: 'r2_e1', category: 'ENGRASE', name: 'General Suspensión y rodamientos ruedas delanteras' },
          { id: 'r2_e2', category: 'ENGRASE', name: 'Articulaciones, Crucetas, Cardanes, Bujes y Pasadores' }
        ]
      },
      {
        name: 'LÍQUIDOS',
        items: [
          { id: 'r2_l1', category: 'LÍQUIDOS', name: 'Agua Batería' },
          { id: 'r2_l2', category: 'LÍQUIDOS', name: 'Líquido Refrigerante y LimpiaParabrisas' },
          { id: 'r2_l3', category: 'LÍQUIDOS', name: 'Aceites de dirección, Caja y Diferencial' }
        ]
      },
      {
        name: 'TENSIÓN',
        items: [
          { id: 'r2_t1', category: 'TENSIÓN', name: 'Frenos' },
          { id: 'r2_t2', category: 'TENSIÓN', name: 'Correas Motor' },
          { id: 'r2_t3', category: 'TENSIÓN', name: 'Embrague y/o calibrar varillaje', note: 'Según parámetros' }
        ]
      },
      {
        name: 'INSPECCIÓN',
        items: [
          { id: 'r2_i1', category: 'INSPECCIÓN', name: 'Luces Delanteras, Traseras y furgón' },
          { id: 'r2_i2', category: 'INSPECCIÓN', name: 'Luces e Indicadores de Tablero' },
          { id: 'r2_i3', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Refrigeración y la concentración de refrigerante' },
          { id: 'r2_i4', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Aceite' },
          { id: 'r2_i5', category: 'INSPECCIÓN', name: 'Terminales y Rótulas' },
          { id: 'r2_i6', category: 'INSPECCIÓN', name: 'Suspensión en General' },
          { id: 'r2_i7', category: 'INSPECCIÓN', name: 'Sistema Admisión y Escape (Conductos y Turbo)' },
          { id: 'r2_i8', category: 'INSPECCIÓN', name: 'Fugas de aire y aceites' },
          { id: 'r2_i9', category: 'INSPECCIÓN', name: 'Marcha Mínima motor' },
          { id: 'r2_i10', category: 'INSPECCIÓN', name: 'Dirección' },
          { id: 'r2_i11', category: 'INSPECCIÓN', name: 'Funcionamiento Freno de Motor' },
          { id: 'r2_i12', category: 'INSPECCIÓN', name: 'Varillaje Dirección' },
          { id: 'r2_i13', category: 'INSPECCIÓN', name: 'Sistema Combustible (Abrazaderas y Mangueras)' }
        ]
      }
    ]
  },
  rutina_3: {
    id: 'rutina_3',
    title: 'RUTINA 3',
    subtitle: 'Cambio de Filtros, Engrase, Líquidos y Suspensión',
    description: 'Mantenimiento preventivo especializado con énfasis en filtros secundarios, rotación de llantas, limpieza de trampa de agua y suspensión.',
    categories: [
      {
        name: 'CAMBIO',
        items: [
          { id: 'r3_c1', category: 'CAMBIO', name: 'Aceite Motor' },
          { id: 'r3_c2', category: 'CAMBIO', name: 'Filtro de aceite' },
          { id: 'r3_c3', category: 'CAMBIO', name: 'Filtro combustible primario' },
          { id: 'r3_c4', category: 'CAMBIO', name: 'Filtro combustible secundario o trampa de agua' },
          { id: 'r3_c5', category: 'CAMBIO', name: 'Filtro de aire secundario' }
        ]
      },
      {
        name: 'ENGRASE',
        items: [
          { id: 'r3_e1', category: 'ENGRASE', name: 'General Suspensión' },
          { id: 'r3_e2', category: 'ENGRASE', name: 'Articulaciones, Crucetas, Cardanes, Bujes y Pasadores' }
        ]
      },
      {
        name: 'LÍQUIDOS',
        items: [
          { id: 'r3_l1', category: 'LÍQUIDOS', name: 'Agua Batería' },
          { id: 'r3_l2', category: 'LÍQUIDOS', name: 'Líquido Refrigerante y LimpiaParabrisas' },
          { id: 'r3_l3', category: 'LÍQUIDOS', name: 'Aceites de dirección, Caja y Diferencial' }
        ]
      },
      {
        name: 'TENSIÓN',
        items: [
          { id: 'r3_t1', category: 'TENSIÓN', name: 'Frenos' },
          { id: 'r3_t2', category: 'TENSIÓN', name: 'Correas Motor' },
          { id: 'r3_t3', category: 'TENSIÓN', name: 'Embrague y/o calibrar varillaje', note: 'Según parámetros' }
        ]
      },
      {
        name: 'INSPECCIÓN',
        items: [
          { id: 'r3_i1', category: 'INSPECCIÓN', name: 'Filtro de aire primario y secundario' },
          { id: 'r3_i2', category: 'INSPECCIÓN', name: 'Luces Delanteras, Traseras' },
          { id: 'r3_i3', category: 'INSPECCIÓN', name: 'Luces e Indicadores de Tablero' },
          { id: 'r3_i4', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Refrigeración y la concentración de refrigerante' },
          { id: 'r3_i5', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Aceite' },
          { id: 'r3_i6', category: 'INSPECCIÓN', name: 'Sistema Admisión y Escape (Conductos y Turbo)' },
          { id: 'r3_i7', category: 'INSPECCIÓN', name: 'Terminales y Rótulas' },
          { id: 'r3_i8', category: 'INSPECCIÓN', name: 'Fugas de aire y aceites' },
          { id: 'r3_i9', category: 'INSPECCIÓN', name: 'Suspensión en General' },
          { id: 'r3_i10', category: 'INSPECCIÓN', name: 'Marcha Mínima motor' },
          { id: 'r3_i11', category: 'INSPECCIÓN', name: 'Presión y labrado llantas' },
          { id: 'r3_i12', category: 'INSPECCIÓN', name: 'Rotar llantas (si es necesario)' }
        ]
      },
      {
        name: 'LIMPIEZA',
        items: [
          { id: 'r3_lp1', category: 'LIMPIEZA', name: 'Trampa de agua (Sistema de combustible)' }
        ]
      }
    ]
  },
  rutina_4: {
    id: 'rutina_4',
    title: 'RUTINA 4',
    subtitle: 'Sistema Eléctrico y Diagnóstico (Completa)',
    description: 'La rutina más completa de mantenimiento preventivo, abarcando sistemas hidráulicos, transmisión, alineación de dirección, diagnóstico eléctrico y componentes integrales.',
    categories: [
      {
        name: 'CAMBIO',
        items: [
          { id: 'r4_c1', category: 'CAMBIO', name: 'Aceite Motor' },
          { id: 'r4_c2', category: 'CAMBIO', name: 'Filtro de aceite' },
          { id: 'r4_c3', category: 'CAMBIO', name: 'Filtro Aire Secundario' },
          { id: 'r4_c4', category: 'CAMBIO', name: 'Filtro aceite hidráulico' },
          { id: 'r4_c5', category: 'CAMBIO', name: 'Filtro de transmisión' },
          { id: 'r4_c6', category: 'CAMBIO', name: 'Aceite dirección' },
          { id: 'r4_c7', category: 'CAMBIO', name: 'Correas Motor' },
          { id: 'r4_c8', category: 'CAMBIO', name: 'Líquido Refrigerante' },
          { id: 'r4_c9', category: 'CAMBIO', name: 'Filtro de aire primario' },
          { id: 'r4_c10', category: 'CAMBIO', name: 'Filtro combustible primario' },
          { id: 'r4_c11', category: 'CAMBIO', name: 'Filtro de combustible secundario o trampa de agua' },
          { id: 'r4_c12', category: 'CAMBIO', name: 'Aceite diferencial' },
          { id: 'r4_c13', category: 'CAMBIO', name: 'Aceite caja de velocidades' },
          { id: 'r4_c14', category: 'CAMBIO', name: 'Filtro aire compresor (si aplica)' }
        ]
      },
      {
        name: 'ENGRASE',
        items: [
          { id: 'r4_e1', category: 'ENGRASE', name: 'General Suspensión' },
          { id: 'r4_e2', category: 'ENGRASE', name: 'Articulaciones, Crucetas, Cardanes, Bujes y Pasadores' },
          { id: 'r4_e3', category: 'ENGRASE', name: 'Rodamientos ruedas delanteras' }
        ]
      },
      {
        name: 'ALINEACIÓN',
        items: [
          { id: 'r4_a1', category: 'ALINEACIÓN', name: 'Dirección' }
        ]
      },
      {
        name: 'LÍQUIDOS',
        items: [
          { id: 'r4_l1', category: 'LÍQUIDOS', name: 'Agua Batería' },
          { id: 'r4_l2', category: 'LÍQUIDOS', name: 'Líquido Refrigerante y LimpiaParabrisas' },
          { id: 'r4_l3', category: 'LÍQUIDOS', name: 'Aceites de dirección, Caja y Diferencial' }
        ]
      },
      {
        name: 'TENSIÓN',
        items: [
          { id: 'r4_t1', category: 'TENSIÓN', name: 'Frenos' },
          { id: 'r4_t2', category: 'TENSIÓN', name: 'Correas Motor' },
          { id: 'r4_t3', category: 'TENSIÓN', name: 'Embrague y/o calibrar varillaje', note: 'Según parámetros' }
        ]
      },
      {
        name: 'INSPECCIÓN',
        items: [
          { id: 'r4_i1', category: 'INSPECCIÓN', name: 'Luces Delanteras, Traseras' },
          { id: 'r4_i2', category: 'INSPECCIÓN', name: 'Luces e Indicadores de Tablero' },
          { 
            id: 'r4_i3', 
            category: 'INSPECCIÓN', 
            name: 'Tuberías y Mangueras Refrigeración y la concentración del refrigerante',
            activeFrequencies: ['5.000 km'] 
          },
          { id: 'r4_i4', category: 'INSPECCIÓN', name: 'Tuberías y Mangueras Aceite' },
          { id: 'r4_i5', category: 'INSPECCIÓN', name: 'Sistema Admisión y Escape (Conductos y Turbo)' },
          { 
            id: 'r4_i6', 
            category: 'INSPECCIÓN', 
            name: 'Terminales y Rótulas',
            activeFrequencies: ['10.000 km'] 
          },
          { id: 'r4_i7', category: 'INSPECCIÓN', name: 'Fugas de aire y aceites' },
          { id: 'r4_i8', category: 'INSPECCIÓN', name: 'Suspensión en General' },
          { id: 'r4_i9', category: 'INSPECCIÓN', name: 'Marcha Mínima motor' },
          { id: 'r4_i10', category: 'INSPECCIÓN', name: 'Presión y labrado llantas' },
          { id: 'r4_i11', category: 'INSPECCIÓN', name: 'Rotar llantas (si es necesario)' },
          { id: 'r4_i12', category: 'INSPECCIÓN', name: 'Freno de motor' },
          { 
            id: 'r4_i13', 
            category: 'INSPECCIÓN', 
            name: 'Varillaje de dirección',
            activeFrequencies: ['20.000 km'] 
          }
        ]
      }
    ]
  }
};
