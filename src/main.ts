import { MessageService } from 'primeng/api';
import { bootstrapApplication } from '@angular/platform-browser';
import { registerLocaleData } from '@angular/common';
import localeArEg from '@angular/common/locales/ar-EG';
import { AppComponent } from '@/views/app/app.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { importProvidersFrom } from '@angular/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClient } from '@angular/common/http';
import { routes } from '@/routes/app.routes';
import { authInterceptor } from '@/http-interceptors/auth.interceptor';
import configInit from '@/inits/config.init';
import { provideInterceptors } from 'cast-response';
import { GeneralInterceptor } from '@/model-interceptors/general-interceptor';

registerLocaleData(localeArEg);

export function HttpLoaderFactory(http: HttpClient): TranslateHttpLoader {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

bootstrapApplication(AppComponent, {
  providers: [
    MessageService,
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideInterceptors([GeneralInterceptor]),
    provideAnimations(),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'ar',
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      })
    ),
    configInit,
  ],
}).catch((err) => console.error(err));
