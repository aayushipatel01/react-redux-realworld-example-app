import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import { User } from '../../core/models';
import { logout } from '../../store/auth.actions';
import { settingsPageUnloaded, settingsSavedRequested } from '../../store/settings.actions';
import {
  selectCurrentUser,
  selectSettingsErrors,
  selectSettingsInProgress,
} from '../../store/selectors';
import { ListErrorsComponent } from '../list-errors/list-errors.component';
import { SettingsFormComponent } from './settings-form.component';

interface SettingsViewModel {
  currentUser: User | null;
  inProgress: boolean;
  errors: { [key: string]: string[] } | null;
}

/** Ported from src/components/Settings.js. */
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [AsyncPipe, NgIf, ListErrorsComponent, SettingsFormComponent],
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnDestroy {
  private readonly store = inject(Store);

  readonly vm$: Observable<SettingsViewModel> = combineLatest([
    this.store.select(selectCurrentUser),
    this.store.select(selectSettingsInProgress),
    this.store.select(selectSettingsErrors),
  ]).pipe(map(([currentUser, inProgress, errors]) => ({ currentUser, inProgress, errors })));

  submitForm(user: Partial<User>): void {
    this.store.dispatch(settingsSavedRequested({ user }));
  }

  clickLogout(): void {
    this.store.dispatch(logout());
  }

  ngOnDestroy(): void {
    this.store.dispatch(settingsPageUnloaded());
  }
}
