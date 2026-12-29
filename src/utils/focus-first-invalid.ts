// Moves to the first field that needs fixing, after a form is submitted with errors
export function focusFirstInvalid(host: HTMLElement): void {
  const field = host.querySelector<HTMLElement>('.ng-invalid[formControlName]');
  const target = field?.matches('input, textarea, select') ? field : field?.querySelector<HTMLElement>('input, [tabindex]');
  target?.focus();
}
