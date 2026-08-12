import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import { ListErrorsComponent } from '../list-errors/list-errors.component';
import { loginPageUnloaded, loginRequested, updateFieldAuth } from '../../store/auth.actions';
import {
  selectAuthEmail,
  selectAuthErrors,
  selectAuthInProgress,
  selectAuthPassword,
} from '../../store/selectors';

interface LoginViewModel {
  email: string;
  password: string;
  inProgress: boolean;
  errors: { [key: string]: string[] } | null;
}

/** Ported from src/components/Login.js. */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [AsyncPipe, NgIf, FormsModule, RouterLink, ListErrorsComponent],
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnDestroy {
  private readonly store = inject(Store);

  readonly vm$: Observable<LoginViewModel> = combineLatest([
    this.store.select(selectAuthEmail),
    this.store.select(selectAuthPassword),
    this.store.select(selectAuthInProgress),
    this.store.select(selectAuthErrors),
  ]).pipe(map(([email, password, inProgress, errors]) => ({ email, password, inProgress, errors })));

  changeEmail(value: string): void {
    this.store.dispatch(updateFieldAuth({ key: 'email', value }));
  }

  changePassword(value: string): void {
    this.store.dispatch(updateFieldAuth({ key: 'password', value }));
  }

  submitForm(email: string, password: string): void {
    this.store.dispatch(loginRequested({ email, password }));
  }

  ngOnDestroy(): void {
    this.store.dispatch(loginPageUnloaded());
  }
}
