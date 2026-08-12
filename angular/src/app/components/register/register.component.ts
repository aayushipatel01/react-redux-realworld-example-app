import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import { ListErrorsComponent } from '../list-errors/list-errors.component';
import {
  registerPageUnloaded,
  registerRequested,
  updateFieldAuth,
} from '../../store/auth.actions';
import {
  selectAuthEmail,
  selectAuthErrors,
  selectAuthInProgress,
  selectAuthPassword,
  selectAuthUsername,
} from '../../store/selectors';

interface RegisterViewModel {
  username: string;
  email: string;
  password: string;
  inProgress: boolean;
  errors: { [key: string]: string[] } | null;
}

/** Ported from src/components/Register.js. */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [AsyncPipe, NgIf, FormsModule, RouterLink, ListErrorsComponent],
  templateUrl: './register.component.html',
})
export class RegisterComponent implements OnDestroy {
  private readonly store = inject(Store);

  readonly vm$: Observable<RegisterViewModel> = combineLatest([
    this.store.select(selectAuthUsername),
    this.store.select(selectAuthEmail),
    this.store.select(selectAuthPassword),
    this.store.select(selectAuthInProgress),
    this.store.select(selectAuthErrors),
  ]).pipe(
    map(([username, email, password, inProgress, errors]) => ({
      username,
      email,
      password,
      inProgress,
      errors,
    })),
  );

  changeUsername(value: string): void {
    this.store.dispatch(updateFieldAuth({ key: 'username', value }));
  }

  changeEmail(value: string): void {
    this.store.dispatch(updateFieldAuth({ key: 'email', value }));
  }

  changePassword(value: string): void {
    this.store.dispatch(updateFieldAuth({ key: 'password', value }));
  }

  submitForm(username: string, email: string, password: string): void {
    this.store.dispatch(registerRequested({ username, email, password }));
  }

  ngOnDestroy(): void {
    this.store.dispatch(registerPageUnloaded());
  }
}
