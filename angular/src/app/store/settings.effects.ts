import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { switchMap } from 'rxjs/operators';

import { AuthService } from '../core/auth.service';
import { UserResponse } from '../core/models';
import * as types from './action-types';
import { promiseEffect } from './promise-effect';
import { settingsSaved, settingsSavedRequested } from './settings.actions';

export const settingsSavedEffect = createEffect(
  (actions$ = inject(Actions), store = inject(Store), auth = inject(AuthService)) =>
    actions$.pipe(
      ofType(settingsSavedRequested),
      switchMap(({ user }) =>
        promiseEffect<UserResponse>(store, {
          subtype: types.SETTINGS_SAVED,
          work: () => auth.save(user),
          success: (payload) => settingsSaved({ payload }),
          failure: (payload) => settingsSaved({ payload: payload as never, error: true }),
        }),
      ),
    ),
  { functional: true },
);

export const settingsEffects = { settingsSavedEffect };
