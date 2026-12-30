import { afterNextRender, Component, ElementRef, inject, Injector, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { finalize } from 'rxjs';
import { ClinicType } from '@/enums/clinic-type.enum';
import { ContactTime } from '@/enums/contact-time.enum';
import { DemoRequestService } from '@/services/public/demo-request.service';
import { FormFieldComponent } from '@/shared/form-field/form-field.component';
import { HumanCheckComponent } from '@/shared/human-check/human-check.component';
import { getApiErrorKey } from '@/utils/api-response';
import { focusFirstInvalid } from '@/utils/focus-first-invalid';
import { mobileNumber, notBlank } from '@/utils/validators';

type Step = 'clinic' | 'person' | 'time';

@Component({
  selector: 'app-demo-form',
  imports: [ReactiveFormsModule, TranslatePipe, InputText, Textarea, FormFieldComponent, HumanCheckComponent],
  templateUrl: './demo-form.component.html',
  styleUrl: './demo-form.component.scss',
})
export class DemoFormComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private injector = inject(Injector);
  private demoRequests = inject(DemoRequestService);

  protected readonly steps: Step[] = ['clinic', 'person', 'time'];
  protected readonly clinicTypes = [
    { value: ClinicType.Solo, key: 'DEMO.SOLO' },
    { value: ClinicType.AlliedHealth, key: 'DEMO.ALLIED' },
    { value: ClinicType.Center, key: 'DEMO.CENTER' },
  ];
  protected readonly times = [
    { value: ContactTime.Morning, key: 'DEMO.MORNING' },
    { value: ContactTime.Afternoon, key: 'DEMO.AFTERNOON' },
    { value: ContactTime.Evening, key: 'DEMO.EVENING' },
  ];

  protected readonly form = new FormGroup({
    clinic: new FormGroup({ clinicType: new FormControl<ClinicType | null>(null, [Validators.required]) }),
    person: new FormGroup({
      name: new FormControl('', { nonNullable: true, validators: [Validators.required, notBlank, Validators.minLength(2), Validators.maxLength(200)] }),
      mobile: new FormControl('', { nonNullable: true, validators: [Validators.required, mobileNumber] }),
    }),
    time: new FormGroup({
      contactTime: new FormControl<ContactTime | null>(null, [Validators.required]),
      note: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(1000)] }),
    }),
  });
  protected readonly step = signal(0);
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  protected readonly errorKey = signal('');

  protected next(): void {
    const group = this.form.controls[this.steps[this.step()]];
    group.markAllAsTouched();
    if (group.invalid) return focusFirstInvalid(this.host.nativeElement);
    if (this.step() < this.steps.length - 1) this.goTo(this.step() + 1);
    else this.send();
  }

  protected goTo(step: number): void {
    this.errorKey.set('');
    this.step.set(step);
    this.focusTitle();
  }

  private send(): void {
    if (this.sending()) return;
    const { clinic, person, time } = this.form.getRawValue();
    this.sending.set(true);
    this.errorKey.set('');
    this.demoRequests
      .send({ clinicType: clinic.clinicType!, ...person, contactTime: time.contactTime!, note: time.note.trim() || undefined })
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: () => {
          this.sent.set(true);
          this.focusTitle();
        },
        error: (error) => this.errorKey.set(getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
      });
  }

  // The next step starts at its title, for the keyboard and for screen readers
  private focusTitle(): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true }), { injector: this.injector });
  }
}
