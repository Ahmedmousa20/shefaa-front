import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { from, map, Observable, switchMap } from 'rxjs';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';
import { shrinkImage } from '@/utils/image-file';

const HEADERS = { 'X-Skip-Loading': 'true' };

// Private pictures and PDFs of patients. The path says which end point keeps them.
@Injectable({ providedIn: 'root' })
export class MedicalFileService {
  private http = inject(HttpClient);
  private mainUrl = inject(UrlService).URLS.MAIN_URL;

  // The answer is the name to save
  upload(path: string, file: File): Observable<string> {
    return from(shrinkImage(file)).pipe(
      switchMap((smaller) => {
        const formData = new FormData();
        formData.append('file', smaller, file.name);
        return this.http.post<ResponseData<string>>(this.mainUrl + path, formData, { headers: HEADERS });
      }),
      map((response) => unwrapResponse<string>(response))
    );
  }

  // The file needs the user's token, so it can't be a plain link. The name is not in the address itself,
  // because the token isn't sent to addresses that end like a public picture.
  load(path: string, name: string): Observable<Blob> {
    return this.http.get(this.mainUrl + path, { params: { name }, responseType: 'blob', headers: HEADERS });
  }
}
