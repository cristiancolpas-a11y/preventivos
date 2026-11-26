import React, { useState } from 'react';
import { Camera, Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import { generatePhotoMosaic } from '../utils/mosaic';

interface PhotoCollageUploaderProps {
  onMosaicGenerated: (mosaicDataUrl: string) => void;
  initialMosaic?: string;
}

export const PhotoCollageUploader: React.FC<PhotoCollageUploaderProps> = ({
  onMosaicGenerated,
  initialMosaic
}) => {
  const [photos, setPhotos] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mosaicUrl, setMosaicUrl] = useState<string>(initialMosaic || '');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPhotos: string[] = [...photos];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      const p = new Promise<string>((resolve) => {
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.readAsDataURL(file);
      });
      const dataUrl = await p;
      newPhotos.push(dataUrl);
    }

    setPhotos(newPhotos);
    await updateMosaic(newPhotos);
  };

  const removePhoto = async (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    await updateMosaic(newPhotos);
  };

  const updateMosaic = async (currentPhotos: string[]) => {
    if (currentPhotos.length === 0) {
      setMosaicUrl('');
      onMosaicGenerated('');
      return;
    }
    setIsGenerating(true);
    try {
      const mosaic = await generatePhotoMosaic(currentPhotos);
      setMosaicUrl(mosaic);
      onMosaicGenerated(mosaic);
    } catch (err) {
      console.error('Error generating mosaic:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Add sample placeholder photo for testing or when camera isn't handy
  const addSamplePhoto = async () => {
    // Generate a nice sample canvas preview image
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 600;
    sampleCanvas.height = 450;
    const ctx = sampleCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(0, 0, 600, 450);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`Inspección Camión #${photos.length + 1}`, 50, 100);
      ctx.font = '18px sans-serif';
      ctx.fillText(`Evidencia fotográfica taller - ${new Date().toLocaleDateString()}`, 50, 150);
    }
    const sampleDataUrl = sampleCanvas.toDataURL('image/jpeg');
    const newPhotos = [...photos, sampleDataUrl];
    setPhotos(newPhotos);
    await updateMosaic(newPhotos);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <label className="block text-sm font-semibold text-slate-800">
            Evidencia Fotográfica (Collage / Mosaico)
          </label>
          <p className="text-xs text-slate-500">
            Tome fotos o suba imágenes de la revisión. Se combinarán automáticamente en un mosaico oficial.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow transition-colors">
            <Camera className="w-4 h-4" /> Adjuntar Fotos
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={addSamplePhoto}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg border border-slate-300 transition-colors"
          >
            <Camera className="w-3.5 h-3.5 text-sky-600" /> Foto Rápida
          </button>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          {photos.map((photo, idx) => (
            <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-300 aspect-video bg-black/5">
              <img src={photo} alt={`Evidencia ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(idx)}
                className="absolute top-1.5 right-1.5 bg-red-600/90 hover:bg-red-700 text-white p-1.5 rounded-md shadow opacity-90 group-hover:opacity-100 transition-opacity"
                title="Eliminar foto"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <span className="absolute bottom-1 left-1 bg-black/75 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
                #{idx + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      {isGenerating && (
        <div className="text-xs text-sky-600 flex items-center gap-2 animate-pulse font-medium">
          <ImageIcon className="w-4 h-4 animate-spin" /> Generando mosaico de evidencia fotográfica...
        </div>
      )}

      {mosaicUrl && !isGenerating && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-emerald-600" /> Vista previa del Collage Oficial generado ({photos.length} fotos):
          </div>
          <div className="rounded-xl overflow-hidden border-2 border-emerald-500/40 bg-slate-900 shadow-lg max-h-64 flex items-center justify-center p-2">
            <img src={mosaicUrl} alt="Collage de Evidencias" className="max-h-56 rounded object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
