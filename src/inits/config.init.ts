import { inject, provideAppInitializer } from '@angular/core';
import { ConfigService } from '@/services/config.service';
import { UrlService } from '@/services/url.service';
import { LanguageService } from '@/services/shared/language.service';
import { forkJoin, tap } from 'rxjs';

export default provideAppInitializer(() => {
  return ((configService, urlService, languageService) => {
    return forkJoin([configService.load(), languageService.init()])
      .pipe(
        tap(() => urlService.setConfigService(configService)),
        tap(() => urlService.prepareUrls())
      );
  })(
    inject(ConfigService),
    inject(UrlService),
    inject(LanguageService)
  );
});
