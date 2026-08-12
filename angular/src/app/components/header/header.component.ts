import { AsyncPipe, LowerCasePipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { selectAppName, selectCurrentUser } from '../../store/selectors';

/** Ported from src/components/Header.js. */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [AsyncPipe, LowerCasePipe, NgIf, RouterLink],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  private readonly store = inject(Store);

  readonly appName$ = this.store.select(selectAppName);
  readonly currentUser$ = this.store.select(selectCurrentUser);
}
