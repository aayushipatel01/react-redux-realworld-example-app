import { HttpErrorResponse } from '@angular/common/http';
import { Action, Store } from '@ngrx/store';
import { EMPTY, Observable, concat, defer, of, take } from 'rxjs';
import { catchError, concatMap } from 'rxjs/operators';

import { asyncEnd, asyncStart } from './auth.actions';
import { selectViewChangeCounter } from './selectors';

function snapshotViewChangeCounter(store: Store): number {
  let counter = 0;
  store
    .select(selectViewChangeCounter)
    .pipe(take(1))
    .subscribe((value) => (counter = value));
  return counter;
}

export interface PromiseEffectConfig<T> {
  /** The resolved action type, used as the ASYNC_START `subtype`. */
  subtype: string;
  work: () => Observable<T>;
  success: (payload: T) => Action;
  failure: (payload: unknown) => Action;
  /** Same escape hatch as `action.skipTracking` in src/middleware.js. */
  skipTracking?: boolean;
}

/**
 * Angular/NgRx equivalent of `promiseMiddleware` in src/middleware.js: dispatches
 * ASYNC_START, then ASYNC_END plus the resolved action, attaches the error body on
 * failure, and drops stale responses when the view changed while the call was in
 * flight (unless `skipTracking` is set).
 */
export function promiseEffect<T>(
  store: Store,
  { subtype, work, success, failure, skipTracking = false }: PromiseEffectConfig<T>,
): Observable<Action> {
  return defer(() => {
    const currentView = snapshotViewChangeCounter(store);
    const isStale = () => !skipTracking && snapshotViewChangeCounter(store) !== currentView;

    return concat(
      of(asyncStart({ subtype })),
      work().pipe(
        concatMap((res) =>
          isStale() ? EMPTY : of(asyncEnd({ promise: res }), success(res)),
        ),
        catchError((error: unknown) => {
          if (isStale()) {
            return EMPTY;
          }
          const payload = error instanceof HttpErrorResponse ? error.error : null;
          return skipTracking
            ? of(failure(payload))
            : of(asyncEnd({ promise: payload }), failure(payload));
        }),
      ),
    );
  });
}
