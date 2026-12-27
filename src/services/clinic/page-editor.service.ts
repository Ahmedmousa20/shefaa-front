import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PageContent, PageEditor } from '@/models/clinic/page-config/page-content';
import { ResponseData } from '@/models/shared/response/response-data';
import { UrlService } from '@/services/url.service';
import { unwrapResponse } from '@/utils/api-response';

// The doctor's page: the draft is saved apart from what patients see
@Injectable({ providedIn: 'root' })
export class PageEditorService {
  private http = inject(HttpClient);
  private url = inject(UrlService).URLS.PAGE_EDITOR;

  load(): Observable<PageEditor> {
    return this.http.get<ResponseData<PageEditor>>(this.url).pipe(map((response) => unwrapResponse<PageEditor>(response)));
  }

  saveDraft(content: PageContent): Observable<PageEditor> {
    return this.http.put<ResponseData<PageEditor>>(`${this.url}/draft`, content).pipe(map((response) => unwrapResponse<PageEditor>(response)));
  }

  publish(content: PageContent): Observable<PageEditor> {
    return this.http.post<ResponseData<PageEditor>>(`${this.url}/publish`, content).pipe(map((response) => unwrapResponse<PageEditor>(response)));
  }

  // Answers the address of the saved photo
  uploadPhoto(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ResponseData<string>>(`${this.url}/photos`, formData).pipe(map((response) => unwrapResponse<string>(response)));
  }
}
