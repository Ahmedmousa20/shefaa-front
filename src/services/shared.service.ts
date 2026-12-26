import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedService {
  sideMenuToggle$ = new Subject<void>();

  // A booking was added from the top bar: an open list, queue or overview loads itself again
  bookingSaved$ = new Subject<void>();

  toggleSideMenu(): void {
    this.sideMenuToggle$.next();
  }
}
