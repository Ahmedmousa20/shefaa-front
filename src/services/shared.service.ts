import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedService {
  sideMenuToggle$ = new Subject<void>();
  isDarkMode$ = new BehaviorSubject<boolean>(false);

  toggleSideMenu(): void {
    this.sideMenuToggle$.next();
  }

  toggleDarkMode(): void {
    this.isDarkMode$.next(!this.isDarkMode$.value);
  }
}
