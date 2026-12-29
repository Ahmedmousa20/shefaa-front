import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { HttpClient, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { provideInterceptors } from 'cast-response';
import { MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { AppTheme } from '@/configs/app-theme';
import { HttpLoaderFactory } from '@/configs/translate-loader';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { authInterceptor } from '@/http-interceptors/auth.interceptor';
import configInit from '@/inits/config.init';
import { GeneralInterceptor } from '@/model-interceptors/general-interceptor';
import { routes } from '@/routes/app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    configInit,
    MessageService,
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })),
    provideInterceptors([GeneralInterceptor]),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: AppTheme,
        options: {
          darkModeSelector: '.dark',
          cssLayer: { name: 'primeng', order: 'theme, base, primeng, components, utilities' },
        },
      },
    }),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: LANGUAGE_ENUM.ARABIC,
        loader: { provide: TranslateLoader, useFactory: HttpLoaderFactory, deps: [HttpClient] },
      })
    ),
  ],
};
