// The upload routes accept jpg/jpeg/png/webp and pdf up to 5 MB (api/src/middleware/upload.middleware.js).
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

/** Returns null when the file is fine, otherwise 'fileType' or 'fileSize' (keys of patient.verification.errors). */
export function checkFile(file, { allowPdf }) {
  const name = file.name.toLowerCase();
  const typeOk = IMAGE_TYPES.includes(file.type) && IMAGE_EXT.some((ext) => name.endsWith(ext));
  const pdfOk = allowPdf && file.type === 'application/pdf' && name.endsWith('.pdf');
  if (!typeOk && !pdfOk) return 'fileType';
  if (file.size > MAX_FILE_BYTES) return 'fileSize';
  return null;
}

export const acceptFor = ({ allowPdf }) => (allowPdf ? 'image/jpeg,image/png,image/webp,application/pdf' : 'image/jpeg,image/png,image/webp');
