import { booleanAttribute, Component, DestroyRef, ElementRef, effect, inject, input, model, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { concatMap, finalize, from } from 'rxjs';
import { MedicalFileService } from '@/services/clinic/medical-file.service';
import { getApiErrorKey } from '@/utils/api-response';
import { medicalFileError } from '@/utils/image-file';

const MAX_FILES = 10;

interface OpenFile {
  url: string;
  isPdf: boolean;
}

// The pictures and PDFs of a patient's paper, by the names that the API gave them.
// They open on the same page. When editable, files are uploaded as soon as they are chosen.
@Component({
  selector: 'app-medical-files',
  imports: [TranslatePipe],
  templateUrl: './medical-files.component.html',
  styleUrl: './medical-files.component.scss',
})
export class MedicalFilesComponent {
  readonly files = model.required<string[]>();
  // The end point that keeps the files
  readonly path = input.required<string>();
  // Translation key that names the group
  readonly label = input.required<string>();
  readonly editable = input(false, { transform: booleanAttribute });

  private service = inject(MedicalFileService);
  private destroyRef = inject(DestroyRef);
  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');

  // How many files are still to be uploaded
  readonly uploading = signal(0);
  // The percentage of the file that is being uploaded
  protected readonly progress = signal(0);
  protected readonly maxFiles = MAX_FILES;
  protected readonly errorKey = signal('');
  protected readonly opened = signal<string | null>(null);
  // The loaded files by name. Null for one that failed.
  protected readonly loaded = signal<Record<string, OpenFile | null>>({});
  private readonly requested = new Set<string>();

  constructor() {
    effect(() => {
      for (const name of this.files()) this.load(name);
    });
    this.destroyRef.onDestroy(() => {
      for (const file of Object.values(this.loaded())) if (file) URL.revokeObjectURL(file.url);
    });
  }

  protected choose(field: HTMLInputElement): void {
    this.add(Array.from(field.files ?? []));
    // So that choosing the same file again is noticed
    field.value = '';
  }

  protected drop(event: DragEvent): void {
    // Or the browser leaves the page to show the file
    event.preventDefault();
    if (!this.uploading()) this.add(Array.from(event.dataTransfer?.files ?? []));
  }

  private add(chosen: File[]): void {
    const files = chosen.slice(0, MAX_FILES - this.files().length);
    const error = files.map(medicalFileError).find((key) => key) ?? '';
    this.errorKey.set(error);
    if (error || !files.length) return;

    this.uploading.set(files.length);
    this.progress.set(0);
    from(files)
      .pipe(
        concatMap((file) => this.service.upload(this.path(), file, (percent) => this.progress.set(percent))),
        // The files after one that failed are not sent
        finalize(() => this.uploading.set(0)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (name) => {
          this.files.update((names) => [...names, name]);
          this.progress.set(0);
          this.uploading.update((count) => count - 1);
        },
        error: (error) => this.errorKey.set(getApiErrorKey(error, 'FILES.UPLOAD_FAILED')),
      });
  }

  protected remove(name: string): void {
    this.files.update((names) => names.filter((other) => other !== name));
  }

  protected open(name: string): void {
    const file = this.loaded()[name];
    if (!file) return;
    // Phones can't show a PDF inside a page
    if (file.isPdf) window.open(file.url, '_blank');
    else {
      this.opened.set(name);
      this.viewer().nativeElement.showModal();
    }
  }

  private load(name: string): void {
    if (this.requested.has(name)) return;
    this.requested.add(name);
    const show = (file: OpenFile | null) => this.loaded.update((loaded) => ({ ...loaded, [name]: file }));
    this.service
      .load(this.path(), name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (blob) => show({ url: URL.createObjectURL(blob), isPdf: name.endsWith('.pdf') }),
        error: () => show(null),
      });
  }
}
