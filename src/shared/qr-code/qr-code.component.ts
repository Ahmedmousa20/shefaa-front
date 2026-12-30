import { Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

// The light border that a camera needs around the code, in squares
const MARGIN = 4;

// A text as a QR code. It is drawn as lines, so it stays sharp on paper.
@Component({
  selector: 'app-qr-code',
  template: `
    <svg [attr.viewBox]="viewBox()" role="img" [attr.aria-label]="label()" shape-rendering="crispEdges">
      <rect width="100%" height="100%" fill="#fff" />
      <path [attr.d]="squares()" fill="#000" />
    </svg>
  `,
  styles: ':host { display: block; } svg { display: block; width: 100%; print-color-adjust: exact; }',
})
export class QrCodeComponent {
  readonly text = input.required<string>();
  readonly label = input.required<string>();

  private readonly code = computed(() => {
    // The size follows the text. M still reads with a small part of the paper damaged.
    const code = qrcode(0, 'M');
    code.addData(this.text());
    code.make();
    return code;
  });
  protected readonly viewBox = computed(() => {
    const size = this.code().getModuleCount() + MARGIN * 2;
    return `0 0 ${size} ${size}`;
  });
  protected readonly squares = computed(() => {
    const code = this.code();
    const rows = Array.from({ length: code.getModuleCount() }, (_, index) => index);
    return rows
      .flatMap((row) => rows.filter((column) => code.isDark(row, column)).map((column) => `M${column + MARGIN} ${row + MARGIN}h1v1h-1z`))
      .join('');
  });
}
