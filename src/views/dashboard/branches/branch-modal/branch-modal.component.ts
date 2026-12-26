import { Component, Inject, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { BasePopupComponent } from '@/abstracts/base-components/base-popup/base-popup.component';
import { Branch } from '@/models/clinic/branch';
import { GovernorateCities } from '@/models/clinic/lookup/governorate';
import { CityService } from '@/services/clinic/lookup/city.service';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { AlertService } from '@/services/shared/alert.service';
import { ViewModeEnum } from '@/enums/view-mode-enum';

@Component({
  selector: 'app-branch-modal',
  imports: [CommonModule, InputTextModule, Select, ReactiveFormsModule, TranslateModule],
  templateUrl: './branch-modal.component.html',
  styleUrl: './branch-modal.component.scss',
})
export class BranchModalComponent extends BasePopupComponent<Branch> implements OnInit {
  declare model: Branch;
  declare form: FormGroup;
  alertService = inject(AlertService);
  fb = inject(FormBuilder);
  cityService = inject(CityService);
  governorates: GovernorateCities[] = [];
  nameField = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC ? 'nameAr' : 'name';
  isCreateMode = false;
  declare viewMode: ViewModeEnum;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) { super(); }

  override saveFail(error: Error): void {}
  override prepareModel(model: Branch, form: FormGroup): Branch | Observable<Branch> {
    this.model = Object.assign(model, { ...form.value });
    return this.model;
  }
  override initPopup() {
    this.model = this.data.model;
    this.viewMode = this.data.viewMode;
    this.isCreateMode = this.viewMode === ViewModeEnum.CREATE;
    this.cityService.loadByGovernorate().subscribe({
      next: (governorates) => (this.governorates = governorates),
      error: () => {},
    });
  }
  override buildForm() { this.form = this.fb.group(this.model.buildForm()); }
  beforeSave(model: Branch, form: FormGroup) { return form.valid; }
  afterSave() { this.alertService.showSuccessMessage({ messages: ['COMMON.SAVED_SUCCESSFULLY'] }); }
}
