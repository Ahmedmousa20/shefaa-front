import {
  Component,
  EnvironmentInjector,
  inject,
  input,
  OnInit,
  runInInjectionContext,
} from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, map, merge, Observable, of, startWith, switchMap } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { LocaleNumberPipe } from '@/pipes/locale-number.pipe';
import { ValidationErrorKeyEnum } from '@/enums/validation-error-key-enum';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-validation-messages',
  imports: [TranslatePipe, AsyncPipe, LocaleNumberPipe],
  standalone: true,
  templateUrl: './validation-message.component.html',
  styleUrl: './validation-message.component.scss',
})
export class ValidationMessagesComponent implements OnInit {
  control = input.required<AbstractControl>();
  activeErrors$!: Observable<{ key: string; value: any }[]>;
  errorKey = ValidationErrorKeyEnum;
  private env = inject(EnvironmentInjector);

  ngOnInit(): void {
    runInInjectionContext(this.env, () => {
      this.activeErrors$ = toObservable(this.control).pipe(
        switchMap((ctrl) =>
          merge(of(null), ctrl.statusChanges).pipe(
            startWith(null),
            debounceTime(100),
            map(() => {
              const errors = ctrl.errors ?? {};
              return Object.entries(errors).map(([key, value]) => ({ key, value }));
            })
          )
        )
      );
    });
  }

  getMessageKey(key: string): string | undefined {
    return this.validationMessages[key as ValidationErrorKeyEnum];
  }

  validationMessages: Record<ValidationErrorKeyEnum, string> = {
    [ValidationErrorKeyEnum.REQUIRED]: 'COMMON.REQUIRED_FIELD',
    [ValidationErrorKeyEnum.MIN_LENGTH]: 'COMMON.MIN_LENGTH',
    [ValidationErrorKeyEnum.MAX_LENGTH]: 'COMMON.MAX_LENGTH',
    [ValidationErrorKeyEnum.MIN]: 'COMMON.MIN_VALUE',
    [ValidationErrorKeyEnum.MAX]: 'COMMON.MAX_VALUE',
    [ValidationErrorKeyEnum.EMAIL]: 'COMMON.EMAIL_VALIDATION',
    [ValidationErrorKeyEnum.PASSWORD]: 'COMMON.PASSWORD_VALID',
    [ValidationErrorKeyEnum.PHONE_NUMBER]: 'COMMON.PHONE_NUMBER_VALIDATION',
    [ValidationErrorKeyEnum.SUBDOMAIN]: 'COMMON.SUBDOMAIN_VALIDATION',
    [ValidationErrorKeyEnum.USER_NAME]: 'COMMON.USER_NAME_VALIDATION',
    [ValidationErrorKeyEnum.INTEGER]: 'COMMON.INTEGER_VALIDATION',
    [ValidationErrorKeyEnum.EG_MOBILE]: 'COMMON.EG_MOBILE_VALIDATION',
    [ValidationErrorKeyEnum.MOBILE]: 'BOOKING.INVALID_MOBILE',
    [ValidationErrorKeyEnum.PASSWORD_MISMATCH]: 'COMMON.PASSWORD_MISMATCH',
    [ValidationErrorKeyEnum.SLUG_FORMAT]: 'AUTH.INVALID_SLUG',
    [ValidationErrorKeyEnum.SLUG_TAKEN]: 'AUTH.SLUG_TAKEN',
    [ValidationErrorKeyEnum.SLUG_UNCHECKED]: 'AUTH.SLUG_UNCHECKED',
    [ValidationErrorKeyEnum.INVALID_HOURS]: 'BRANCH.INVALID_HOURS',
    [ValidationErrorKeyEnum.PHONE]: 'SETTINGS.INVALID_PHONE',
    [ValidationErrorKeyEnum.SOCIAL_URL]: 'SETTINGS.INVALID_SOCIAL_URL',
    [ValidationErrorKeyEnum.DOMAIN]: 'SETTINGS.INVALID_DOMAIN',
    [ValidationErrorKeyEnum.VIDEO_URL]: 'PROFILE_PAGE.INVALID_VIDEO',
    [ValidationErrorKeyEnum.UNKNOWN_VARIABLE]: 'AUTOMATION.UNKNOWN_VARIABLE',
    [ValidationErrorKeyEnum.VARIABLE_AT_EDGE]: 'AUTOMATION.VARIABLE_AT_EDGE',
    [ValidationErrorKeyEnum.SAME_PASSWORD]: 'AUTH.SAME_PASSWORD',
  };
}
