import { HttpClient, HttpEventType, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { filter, from, map, Observable, switchMap, tap } from 'rxjs';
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

  // The answer is the name to save. onProgress gets the uploaded percentage.
  upload(path: string, file: File, onProgress: (percent: number) => void): Observable<string> {
    return from(shrinkImage(file)).pipe(
      switchMap((smaller) => {
        const formData = new FormData();
        formData.append('file', smaller, file.name);
        return this.http.post<ResponseData<string>>(this.mainUrl + path, formData, { headers: HEADERS, reportProgress: true, observe: 'events' });
      }),
      tap((event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) onProgress(Math.round((event.loaded / event.total) * 100));
      }),
      filter((event) => event instanceof HttpResponse),
      map((response) => unwrapResponse<string>(response.body!))
    );
  }

  // The file needs the user's token, so it can't be a plain link. The name is not in the address itself,
  // because the token isn't sent to addresses that end like a public picture.
  load(path: string, name: string): Observable<Blob> {
    return this.http.get(this.mainUrl + path, { params: { name }, responseType: 'blob', headers: HEADERS });
  }
}
