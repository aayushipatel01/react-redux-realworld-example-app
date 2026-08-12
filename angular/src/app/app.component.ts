import { AsyncPipe, LowerCasePipe, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';

import { JwtService } from './core/jwt.service';
import { appLoadRequested } from './store/auth.actions';
import { selectAppLoaded, selectAppName, selectCurrentUser } from './store/selectors';

/** Ported from src/components/App.js (auth-relevant parts). */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, LowerCasePipe, NgIf, RouterLink, RouterOutlet],
  template: `
    <nav class="navbar navbar-light">
      <div class="container">
        <a class="navbar-brand" routerLink="/">{{ appName$ | async | lowercase }}</a>
        <ul class="nav navbar-nav pull-xs-right">
          <li class="nav-item" *ngIf="!(currentUser$ | async)">
            <a class="nav-link" routerLink="/login">Sign in</a>
          </li>
          <li class="nav-item" *ngIf="!(currentUser$ | async)">
            <a class="nav-link" routerLink="/register">Sign up</a>
          </li>
          <li class="nav-item" *ngIf="currentUser$ | async as user">
            <a class="nav-link" routerLink="/">{{ user.username }}</a>
          </li>
        </ul>
      </div>
    </nav>
    <router-outlet *ngIf="appLoaded$ | async"></router-outlet>
  `,
})
export class AppComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly jwt = inject(JwtService);

  readonly appName$ = this.store.select(selectAppName);
  readonly appLoaded$ = this.store.select(selectAppLoaded);
  readonly currentUser$ = this.store.select(selectCurrentUser);

  ngOnInit(): void {
    const token = this.jwt.getStoredToken();
    if (token) {
      this.jwt.setToken(token);
    }
    this.store.dispatch(appLoadRequested({ token }));
  }
}
