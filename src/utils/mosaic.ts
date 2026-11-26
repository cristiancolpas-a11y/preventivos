/**
 * Generates a high quality photo mosaic from an array of image files or data URLs.
 */
export async function generatePhotoMosaic(imageSources: string[]): Promise<string> {
  if (imageSources.length === 0) return '';

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return imageSources[0];

  const cols = imageSources.length === 1 ? 1 : imageSources.length === 2 ? 2 : 2;
  const rows = Math.ceil(imageSources.length / cols);
  
  const thumbWidth = 600;
  const thumbHeight = 450;
  const padding = 16;
  const headerHeight = 50;

  canvas.width = cols * thumbWidth + (cols + 1) * padding;
  canvas.height = rows * thumbHeight + (rows + 1) * padding + headerHeight;

  // Background
  ctx.fillStyle = '#0f172a'; // slate-900
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header banner
  ctx.fillStyle = '#1e293b'; // slate-800
  ctx.fillRect(0, 0, canvas.width, headerHeight);

  ctx.fillStyle = '#38bdf8'; // sky-400
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('flota-gerenciaBQ — EVIDENCIA FOTOGRÁFICA DE MANTENIMIENTO', padding, 32);

  let loadedCount = 0;
  const images: HTMLImageElement[] = [];

  return new Promise((resolve) => {
    if (imageSources.length === 0) {
      resolve(canvas.toDataURL('image/jpeg', 0.9));
      return;
    }

    imageSources.forEach((src, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        images[idx] = img;
        loadedCount++;
        if (loadedCount === imageSources.length) {
          drawImages();
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === imageSources.length) {
          drawImages();
        }
      };
      img.src = src;
    });

    function drawImages() {
      const currentCtx = canvas.getContext('2d');
      if (!currentCtx) {
        resolve(canvas.toDataURL('image/jpeg', 0.88));
        return;
      }

      images.forEach((img, idx) => {
        if (!img) return;
        const c = idx % cols;
        const r = Math.floor(idx / cols);

        const x = padding + c * (thumbWidth + padding);
        const y = headerHeight + padding + r * (thumbHeight + padding);

        // Draw card background
        currentCtx.fillStyle = '#1e293b';
        currentCtx.fillRect(x, y, thumbWidth, thumbHeight);

        // Calculate aspect ratio fit
        const hRatio = thumbWidth / img.width;
        const vRatio = thumbHeight / img.height;
        const ratio = Math.max(hRatio, vRatio);

        const centerShiftX = (thumbWidth - img.width * ratio) / 2;
        const centerShiftY = (thumbHeight - img.height * ratio) / 2;

        currentCtx.save();
        currentCtx.beginPath();
        currentCtx.rect(x, y, thumbWidth, thumbHeight);
        currentCtx.clip();

        currentCtx.drawImage(
          img,
          0,
          0,
          img.width,
          img.height,
          x + centerShiftX,
          y + centerShiftY,
          img.width * ratio,
          img.height * ratio
        );
        currentCtx.restore();

        // Border
        currentCtx.strokeStyle = '#334155';
        currentCtx.lineWidth = 2;
        currentCtx.strokeRect(x, y, thumbWidth, thumbHeight);

        // Label
        currentCtx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        currentCtx.fillRect(x + 10, y + thumbHeight - 36, 120, 26);
        currentCtx.fillStyle = '#ffffff';
        currentCtx.font = 'bold 14px sans-serif';
        currentCtx.fillText(`Foto #${idx + 1}`, x + 20, y + thumbHeight - 18);
      });

      resolve(canvas.toDataURL('image/jpeg', 0.88));
    }
  });
}
