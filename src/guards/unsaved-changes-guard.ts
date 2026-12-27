import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { map } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { ConfirmationService } from '@/services/shared/confirmation.service';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

// Asks before leaving a page with changes that were not saved
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() ||
  inject(ConfirmationService)
    .open({ messages: ['COMMON.UNSAVED_CHANGES'], confirmText: 'COMMON.LEAVE', cancelText: 'COMMON.STAY', danger: true })
    .afterClosed()
    .pipe(map((answer) => answer === DIALOG_ENUM.OK));
