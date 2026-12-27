import { exhaustMap, Observable, timer } from 'rxjs';

// Runs a request now and then once every period. A slow answer is waited for, not doubled.
// The request handles its own errors, otherwise the first one would stop the polling.
export function poll<T>(request: () => Observable<T>, periodMs: number): Observable<T> {
  return timer(0, periodMs).pipe(exhaustMap(request));
}
