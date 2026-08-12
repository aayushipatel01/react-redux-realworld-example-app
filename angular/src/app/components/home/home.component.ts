import { AsyncPipe, LowerCasePipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { selectAppName, selectCurrentUser } from '../../store/selectors';

/**
 * Placeholder landing page so the post-login `redirectTo: '/'` has a target.
 * src/components/Home is ported in a later task.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [AsyncPipe, LowerCasePipe, NgIf, RouterLink],
  template: `
    <div class="home-page">
      <div class="banner">
        <div class="container">
          <h1 class="logo-font">{{ appName$ | async | lowercase }}</h1>
          <p>A place to share your knowledge.</p>
        </div>
      </div>
      <div class="container page">
        <p *ngIf="currentUser$ | async as user">Signed in as {{ user.username }}.</p>
        <p *ngIf="!(currentUser$ | async)">
          <a routerLink="/login">Sign in</a> or <a routerLink="/register">Sign up</a>.
        </p>
      </div>
    </div>
  `,
})
export class HomeComponent {
  private readonly store = inject(Store);

  readonly appName$ = this.store.select(selectAppName);
  readonly currentUser$ = this.store.select(selectCurrentUser);
}
