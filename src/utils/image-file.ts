const DOCTOR_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const RECEIPT_TYPES = ['image/jpeg', 'image/png'];
const TRANSFER_TYPES = [...RECEIPT_TYPES, 'application/pdf'];
const TRANSFER_MAX_BYTES = 10 * 1024 * 1024;
const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
const DOCTOR_PHOTO_MAX_BYTES = 4 * 1024 * 1024;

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
