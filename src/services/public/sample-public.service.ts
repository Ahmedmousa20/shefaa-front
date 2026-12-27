import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

// The free times of the invented doctor. Nothing is asked of the API, and nothing is booked.
@Injectable()
export class SamplePublicService {
  getAvailableSlots(): Observable<string[]> {
    return of(['17:00:00', '17:20:00', '18:00:00', '18:40:00', '19:00:00', '19:20:00', '20:00:00', '20:20:00', '20:40:00']);
  }
}
