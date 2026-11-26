export interface VehicleInfo {
  placa: string;
  modelo?: string;
  marca?: string;
  cd?: string;
}

export async function fetchVehiclesFromSheet(): Promise<VehicleInfo[]> {
  const defaultVehicles: VehicleInfo[] = [
    { placa: 'ABC123', modelo: 'MV607', marca: 'International', cd: 'DC La Arenosa' },
    { placa: 'XYZ789', modelo: 'MV607', marca: 'International', cd: 'DC Galapa' },
    { placa: 'DEF456', modelo: 'NPR', marca: 'Chevrolet', cd: 'DC La Arenosa' },
    { placa: 'GHI012', modelo: 'FRR', marca: 'Chevrolet', cd: 'DC Galapa' },
    { placa: 'JKL345', modelo: 'Tector', marca: 'Iveco', cd: 'DC La Arenosa' },
    { placa: 'MNO678', modelo: 'Actros', marca: 'Mercedes-Benz', cd: 'DC Galapa' },
    { placa: 'PQR901', modelo: 'MV607', marca: 'International', cd: 'DC La Arenosa' },
    { placa: 'STU234', modelo: 'NQR', marca: 'Chevrolet', cd: 'DC Galapa' },
    { placa: 'VWX567', modelo: 'Tector', marca: 'Iveco', cd: 'DC La Arenosa' },
    { placa: 'YZA890', modelo: 'MV607', marca: 'International', cd: 'DC Galapa' },
    { placa: 'BOG123', modelo: 'MV607', marca: 'International', cd: 'DC La Arenosa' },
    { placa: 'CTG456', modelo: 'NPR', marca: 'Chevrolet', cd: 'DC Galapa' },
    { placa: 'SMR789', modelo: 'FRR', marca: 'Chevrolet', cd: 'DC La Arenosa' },
    { placa: 'BAQ999', modelo: 'Actros', marca: 'Mercedes-Benz', cd: 'DC Galapa' }
  ];

  try {
    const sheetCsvUrl = localStorage.getItem('flota_gerenciaBQ_master_sheet_url') || '';
    if (sheetCsvUrl) {
      const res = await fetch(sheetCsvUrl);
      const text = await res.text();
      const lines = text.split('\n').filter(l => l.trim().length > 0);
      const vehicles: VehicleInfo[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.replace(/^["']|["']$/g, '').trim());
        if (cols[0]) {
          vehicles.push({
            placa: cols[0].toUpperCase(),
            marca: cols[1] || '',
            modelo: cols[2] || '',
            cd: cols[3] || ''
          });
        }
      }
      if (vehicles.length > 0) return vehicles;
    }
  } catch (err) {
    console.warn('Could not fetch external vehicle sheet, using default fleet base:', err);
  }

  return defaultVehicles;
}
