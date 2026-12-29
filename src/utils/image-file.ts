const DOCTOR_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const RECEIPT_TYPES = ['image/jpeg', 'image/png'];
const TRANSFER_TYPES = [...RECEIPT_TYPES, 'application/pdf'];
const TRANSFER_MAX_BYTES = 10 * 1024 * 1024;
const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
const DOCTOR_PHOTO_MAX_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 2000;

// The translation key of what is wrong with a doctor's photo, or an empty text. The API checks the same rules.
export function doctorPhotoError(file: File): string {
  if (!DOCTOR_PHOTO_TYPES.includes(file.type)) return 'AUTH.PHOTO_TYPE';
  return file.size > DOCTOR_PHOTO_MAX_BYTES ? 'AUTH.PHOTO_SIZE' : '';
}

// The same for the picture of a transfer
export function receiptError(file: File): string {
  if (!RECEIPT_TYPES.includes(file.type)) return 'SUBSCRIPTION.RECEIPT_TYPE';
  return file.size > RECEIPT_MAX_BYTES ? 'SUBSCRIPTION.RECEIPT_SIZE' : '';
}

// The same for the picture or PDF of a transfer that a patient made to the clinic
export function transferFileError(file: File): string {
  if (!TRANSFER_TYPES.includes(file.type)) return 'FILE.INVALID_IMAGE_OR_PDF';
  return file.size > TRANSFER_MAX_BYTES ? 'ACCOUNTS.ATTACHMENT_SIZE' : '';
}

// The same for a patient's paper. A picture is shrunk before it is sent, so its size now doesn't matter.
export function medicalFileError(file: File): string {
  return file.type.startsWith('image/') && TRANSFER_TYPES.includes(file.type) ? '' : transferFileError(file);
}

// A phone photo is several megabytes. This size is still clear to read, and quick to upload and open.
export async function shrinkImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) return file;

  const image = await createImageBitmap(file).catch(() => null);
  // The API answers that the file is broken
  if (!image) return file;
  const scale = MAX_SIDE / Math.max(image.width, image.height);
  if (scale >= 1) return file;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((smaller) => resolve(smaller ?? file), 'image/jpeg', 0.85));
}
