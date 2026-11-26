/**
 * Crop Lens Image Utilities
 * Client-side canvas preprocessing, compression, and multi-part handling.
 */

export interface ProcessedImage {
  id: string;
  data: string; // clean base64 data URI
  preview: string; // alias for data URI preview
  rawBase64: string; // base64 without prefix
  mimeType: string;
  width: number;
  height: number;
  originalSizeKb: number;
  compressedSizeKb: number;
  fileName: string;
}

export async function preprocessImage(
  file: File,
  maxDimension = 1024,
  quality = 0.80,
  scanId?: string,
): Promise<ProcessedImage> {
  const originalSizeKb = Math.round(file.size / 1024);
  const imageId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  console.info(`[LENS] Image received: "${file.name}" (${originalSizeKb} KB, type: ${file.type || 'unknown'})`);
  console.info(`[LENS] Image conversion started | Max dimension: ${maxDimension} | Target quality: ${quality}`);

  return new Promise((resolve, reject) => {
    if (!file || !(file instanceof File)) {
      console.error('KRISHI LENS ERROR: Invalid File object passed to preprocessImage');
      reject(new Error('Invalid image file provided.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      console.error(`KRISHI LENS ERROR: Failed to read file: ${file.name}`, reader.error);
      reject(new Error('Failed to read image file'));
    };

    reader.onload = () => {
      const img = new Image();
      img.onerror = () => {
        console.error(`KRISHI LENS ERROR: Failed to decode image: ${file.name}`);
        reject(new Error('Failed to decode image'));
      };

      img.onload = () => {
        let { width, height } = img;

        if (width <= 0 || height <= 0) {
          console.error(`KRISHI LENS ERROR: Image has zero dimensions: ${width}x${height}`);
          reject(new Error('Image has zero dimensions.'));
          return;
        }

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          console.error('KRISHI LENS ERROR: Could not obtain canvas 2D context');
          reject(new Error('Could not obtain canvas 2D rendering context'));
          return;
        }

        // Use high-quality image smoothing for botanical details
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw image onto canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Export as JPEG with optimal quality
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const rawBase64 = dataUrl.replace(/^data:[a-z/]+;base64,/, '');

        if (!rawBase64 || rawBase64.length < 100) {
          console.error('KRISHI LENS ERROR: Image conversion produced empty base64 data');
          reject(new Error('Image conversion produced empty data.'));
          return;
        }

        const compressedSizeKb = Math.round((rawBase64.length * 3) / 4 / 1024);

        console.info(
          `[LENS] Image conversion completed | Dimensions: ${width}x${height} | MIME: ${mimeType} | Base64 Length: ${rawBase64.length} | Size: ${compressedSizeKb} KB`
        );

        resolve({
          id: imageId,
          data: dataUrl,
          preview: dataUrl,
          rawBase64,
          mimeType,
          width,
          height,
          originalSizeKb,
          compressedSizeKb,
          fileName: file.name,
        });
      };

      img.src = reader.result as string;
    };

    reader.readAsDataURL(file);
  });
}
