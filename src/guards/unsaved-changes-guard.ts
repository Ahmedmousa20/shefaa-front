import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { map, Observable } from 'rxjs';
import { DIALOG_ENUM } from '@/enums/dialog-enum';
import { ConfirmationService } from '@/services/shared/confirmation.service';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

// True when the user chooses to leave and lose the changes
export function askBeforeLeaving(confirmation: ConfirmationService): Observable<boolean> {
  return confirmation
    .open({ messages: ['COMMON.UNSAVED_CHANGES'], confirmText: 'COMMON.LEAVE', cancelText: 'COMMON.STAY', danger: true })
    .afterClosed()
    .pipe(map((answer) => answer === DIALOG_ENUM.OK));
}

// Asks before leaving a page with changes that were not saved
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() || askBeforeLeaving(inject(ConfirmationService));
