import { Component, ElementRef, HostListener, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { Patient } from '@/models/clinic/patient';
import { PaginationParams } from '@/models/shared/pagination-params';
import { PatientService } from '@/services/clinic/patient.service';

const MIN_LENGTH = 2;
const MAX_RESULTS = 6;

// Finds a patient by name, mobile or code. The page around it decides what to do with the patient.
@Component({
  selector: 'app-patient-search',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './patient-search.component.html',
  styleUrl: './patient-search.component.scss',
})
export class PatientSearchComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private patientService = inject(PatientService);

  // Names the elements of the list, for a page that shows two of these at once
  readonly listId = input('patient-search-results');
  readonly picked = output<Patient>();
  // Enter without choosing a patient: what the user typed
  readonly searched = output<string>();

  protected readonly query = new FormControl('', { nonNullable: true });
  protected readonly results = signal<Patient[]>([]);
  protected readonly state = signal<'idle' | 'loading' | 'done' | 'failed'>('idle');
  protected readonly open = signal(false);
  protected readonly active = signal(-1);

  constructor() {
    this.query.valueChanges
      .pipe(
        map((value) => value.trim()),
        tap((value) => {
          this.active.set(-1);
          this.results.set([]);
          this.state.set('loading');
          this.open.set(value.length >= MIN_LENGTH);
        }),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((search) => (search.length < MIN_LENGTH ? of([]) : this.find(search))),
        takeUntilDestroyed()
      )
      .subscribe((patients) => this.results.set(patients));
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    if (event.key === 'ArrowDown' && count) this.active.set((this.active() + 1) % count);
    else if (event.key === 'ArrowUp' && count) this.active.set((this.active() - 1 + count) % count);
    else if (event.key === 'Enter') {
      const patient = this.results()[this.active()];
      if (patient) this.select(patient);
      else this.searchAll();
    } else if (event.key === 'Escape') this.open.set(false);
    else return;
    event.preventDefault();
  }

  protected select(patient: Patient): void {
    this.clear();
    this.picked.emit(patient);
  }

  protected reopen(): void {
    this.open.set(this.query.value.trim().length >= MIN_LENGTH);
  }

  @HostListener('document:mousedown', ['$event'])
  @HostListener('focusout', ['$event'])
  protected closeOutside(event: MouseEvent | FocusEvent): void {
    const target = event instanceof FocusEvent ? event.relatedTarget : event.target;
    if (target instanceof Node && !this.host.nativeElement.contains(target)) this.open.set(false);
  }

  private searchAll(): void {
    const search = this.query.value.trim();
    if (search) this.searched.emit(search);
  }

  clear(): void {
    this.query.setValue('');
  }

  private find(search: string) {
    const page = Object.assign(new PaginationParams(), { pageNumber: 1, pageSize: MAX_RESULTS });
    return this.patientService.loadPaginated(page, { search } as never).pipe(
      tap(() => this.state.set('done')),
      map((response) => response.list),
      catchError(() => {
        this.state.set('failed');
        return of([]);
      })
    );
  }
}
