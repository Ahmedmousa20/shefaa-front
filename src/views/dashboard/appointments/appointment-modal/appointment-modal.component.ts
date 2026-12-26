import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { Appointment } from '@/models/clinic/appointment';
import { Branch } from '@/models/clinic/branch';
import { BranchService } from '@/services/clinic/branch.service';
import { AlertService } from '@/services/shared/alert.service';
import { toTimeSpan } from '@/utils/time';
import { ViewModeEnum } from '@/enums/view-mode-enum';

@Component({
  selector: 'app-appointment-modal',
  imports: [CommonModule, InputTextModule, Select, ReactiveFormsModule, TranslateModule],
  templateUrl: './appointment-modal.component.html',
  styleUrl: './appointment-modal.component.scss',
})
export class AppointmentModalComponent extends BasePopupComponent<Appointment> implements OnInit {
  declare model: Appointment;
  declare form: FormGroup;
  alertService = inject(AlertService);
  fb = inject(FormBuilder);
  branchService = inject(BranchService);
  branches: Branch[] = [];
  isCreateMode = false;
  declare viewMode: ViewModeEnum;

  // Visit type toggle
  visitTypes = [
    { label: 'BOOKING.CONSULTATION', value: 0 },
    { label: 'BOOKING.FOLLOWUP', value: 1 },
  ];

  // Booking source toggle
  bookingSources = [
    { label: 'BOOKING.WALKIN', value: 2 },
    { label: 'BOOKING.PHONE', value: 1 },
  ];

  // Payment method toggle
  paymentMethods = [
    { label: 'BOOKING.CASH', value: 0 },
    { label: 'BOOKING.ELECTRONIC', value: 1 },
  ];

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {
    super();
  }

  get patientNameControl() { return this.form.get('patientName') as FormControl; }
  get mobileControl() { return this.form.get('patientMobile') as FormControl; }

  override saveFail(error: Error): void {}

  override prepareModel(model: Appointment, form: FormGroup): Appointment | Observable<Appointment> {
    this.model = Object.assign(model, { ...form.value, timeSlot: toTimeSpan(form.value.timeSlot) });
    return this.model;
  }

  override initPopup() {
    this.model = this.data.model;
    this.viewMode = this.data.viewMode;
    this.isCreateMode = this.viewMode === ViewModeEnum.CREATE;
    this.branchService.load().subscribe({ next: (branches) => (this.branches = branches), error: () => {} });
  }

  override buildForm() {
    this.form = this.fb.group(this.model.buildForm());
  }

  beforeSave(model: Appointment, form: FormGroup) {
    return form.valid;
  }

  afterSave() {
    this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] });
  }
}
