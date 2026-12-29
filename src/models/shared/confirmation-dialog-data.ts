export class ConfirmationDialogData {
  title?: string;
  declare icon: 'warning' | 'info';
  declare messages: string[];
  confirmText?: string;
  cancelText?: string;
  // Red confirm button, for an action that can't be undone
  danger?: boolean;
}
