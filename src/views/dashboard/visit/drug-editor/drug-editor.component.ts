import { Component, computed, ElementRef, inject, input, OnInit, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AutoComplete } from 'primeng/autocomplete';
import { InputText } from 'primeng/inputtext';
import { catchError, map, merge, of, Subject, switchMap } from 'rxjs';
import { DrugForm } from '@/enums/drug-form.enum';
import { PrescriptionItem } from '@/models/clinic/prescription';
import { DrugService } from '@/services/clinic/drug.service';
import { ChoiceChipsComponent } from '@/shared/choice-chips/choice-chips.component';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';

interface DrugOption {
  id: number | null;
  name: string;
  nameAr?: string;
  form: DrugForm;
  isOwn?: boolean;
}

// One drug of a prescription. Everything works from the keyboard:
// type the name, choose with the arrows, Tab through the choices, and Enter adds it.
@Component({
  selector: 'app-drug-editor',
  imports: [ReactiveFormsModule, TranslatePipe, AutoComplete, InputText, ChoiceChipsComponent, FormFieldComponent],
  templateUrl: './drug-editor.component.html',
  styleUrl: './drug-editor.component.scss',
})
export class DrugEditorComponent implements OnInit {
  // Null for a new drug
  readonly editedItem = input<PrescriptionItem | null>(null);
  readonly saved = output<PrescriptionItem>();
  readonly cancelled = output<void>();

  private drugService = inject(DrugService);
  private translate = inject(TranslateService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doseChips = viewChild.required<ChoiceChipsComponent>('dose');

  protected readonly form = inject(FormBuilder).group({
    // The chosen drug, or the text while the doctor types
    drug: [null as DrugOption | string | null, [Validators.required]],
    dose: [null as string | null],
    frequency: [null as string | null],
    timing: [null as string | null],
    duration: [null as string | null],
    instructions: ['', [Validators.maxLength(500)]],
    notes: ['', [Validators.maxLength(500)]],
  });

  private readonly search$ = new Subject<string>();
  protected readonly options = signal<DrugOption[]>([]);
  protected readonly searchFailed = signal(false);
  private readonly drug = toSignal(this.form.controls.drug.valueChanges);
  protected readonly drugForm = computed(() => {
    const drug = this.drug();
    return drug && typeof drug === 'object' ? drug.form : DrugForm.Other;
  });
  // The doctor changed the line by hand, and then changed a choice
  protected readonly isLineOutdated = signal(false);
  private composedLine = '';

  constructor() {
    this.search$
      .pipe(
        switchMap((text) =>
          this.drugService.search(text).pipe(
            map((drugs) => {
              this.searchFailed.set(false);
              return this.toOptions(drugs, text);
            }),
            // The doctor can still go on with the typed name
            catchError(() => {
              this.searchFailed.set(true);
              return of(this.toOptions([], text));
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((options) => this.options.set(options));

    const { dose, frequency, timing, duration } = this.form.controls;
    merge(dose.valueChanges, frequency.valueChanges, timing.valueChanges, duration.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updateLine());
  }

  ngOnInit(): void {
    const item = this.editedItem();
    if (!item) return;
    this.form.reset(
      { ...item, drug: { id: item.fkDrugId ?? null, name: item.drugName, form: item.form ?? DrugForm.Other } } as never,
      { emitEvent: false }
    );
    this.form.controls.drug.updateValueAndValidity();
    this.composedLine = this.compose();
    this.focusName();
  }

  focusName(): void {
    setTimeout(() => this.host.nativeElement.querySelector<HTMLInputElement>('#drug-name')?.focus());
  }

  hasName(): boolean {
    return !!this.drugName();
  }

  // Also called before the visit is saved, so that a drug typed without Enter isn't lost. False when it can't be added.
  commit(): boolean {
    if (!this.drugName()) return true;
    if (this.form.invalid) return false;

    const { drug, instructions, notes, ...choices } = this.form.getRawValue();
    const chosen = typeof drug === 'object' ? drug : null;
    this.saved.emit({
      ...choices,
      fkDrugId: chosen?.id ?? null,
      drugName: this.drugName(),
      form: this.drugForm(),
      instructions: instructions?.trim() || null,
      notes: notes?.trim() || null,
    });
    this.composedLine = '';
    this.isLineOutdated.set(false);
    this.form.reset({ instructions: '', notes: '' }, { emitEvent: false });
    this.form.controls.drug.updateValueAndValidity();
    return true;
  }

  protected search(text: string): void {
    this.search$.next(text.trim());
  }

  // Enter in the name goes to the choices, with the chosen drug or with the typed text
  protected goToChoices(event?: Event): void {
    event?.preventDefault();
    if (this.drugName()) setTimeout(() => this.doseChips().focus());
  }

  protected add(event?: Event): void {
    event?.preventDefault();
    this.form.markAllAsTouched();
    if (this.drugName() && this.commit()) this.focusName();
    else if (!this.drugName()) this.focusName();
  }

  protected useChoices(): void {
    this.composedLine = this.compose();
    this.form.controls.instructions.setValue(this.composedLine);
    this.isLineOutdated.set(false);
  }

  private drugName(): string {
    const drug = this.form.controls.drug.value;
    return (typeof drug === 'string' ? drug : (drug?.name ?? '')).trim();
  }

  // A line that the doctor wrote by hand is kept until they ask for the new one
  private updateLine(): void {
    const line = this.form.controls.instructions.value ?? '';
    if (!line || line === this.composedLine) this.useChoices();
    else this.isLineOutdated.set(line !== this.compose());
  }

  // The line is for the patient, so it is in Arabic in both languages
  private compose(): string {
    const { dose, frequency, timing, duration } = this.form.getRawValue();
    const forDuration = duration && this.translate.instant('DOSAGE.FOR', { duration });
    return [dose, frequency, timing, forDuration].filter(Boolean).join(' ');
  }

  private toOptions(drugs: { id: number; fkDoctorId?: number; tradeNameEn?: string; tradeNameAr?: string; strength?: string; form: DrugForm }[], typed: string): DrugOption[] {
    const options: DrugOption[] = drugs.map((drug) => ({
      id: drug.id,
      name: [drug.tradeNameEn ?? drug.tradeNameAr, drug.strength].filter(Boolean).join(' '),
      nameAr: drug.tradeNameEn ? drug.tradeNameAr : undefined,
      form: drug.form,
      isOwn: !!drug.fkDoctorId,
    }));
    const isListed = options.some(({ name }) => name.toLowerCase() === typed.toLowerCase());
    return isListed ? options : [...options, { id: null, name: typed, form: DrugForm.Other }];
  }
}
