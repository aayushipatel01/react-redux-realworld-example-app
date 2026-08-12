import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';

import { HeaderComponent } from './components/header/header.component';
import { JwtService } from './core/jwt.service';
import { appLoadRequested } from './store/auth.actions';
import { selectAppLoaded } from './store/selectors';

/** Ported from src/components/App.js. */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterOutlet, HeaderComponent],
  template: `
    <app-header></app-header>
    <router-outlet *ngIf="appLoaded$ | async"></router-outlet>
  `,
})
export class AppComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly jwt = inject(JwtService);

  readonly appLoaded$ = this.store.select(selectAppLoaded);

  ngOnInit(): void {
    const token = this.jwt.getStoredToken();

    if (token) {
      this.jwt.setToken(token);
    }

    this.store.dispatch(appLoadRequested({ token }));
  }
}
