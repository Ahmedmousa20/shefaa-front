import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedService {
  sideMenuToggle$ = new Subject<void>();

  // A booking or a patient was added from outside its list: an open list, queue or overview loads itself again
  clinicDataSaved$ = new Subject<void>();

  toggleSideMenu(): void {
    this.sideMenuToggle$.next();
  }
}
