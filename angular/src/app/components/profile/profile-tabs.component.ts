import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Ported from `renderTabs` in src/components/Profile.js and its override in
 * src/components/ProfileFavorites.js; `favorites` picks which link is active.
 */
@Component({
  selector: 'app-profile-tabs',
  standalone: true,
  imports: [RouterLink],
  template: `
    <ul class="nav nav-pills outline-active">
      <li class="nav-item">
        <a class="nav-link" [class.active]="!favorites" [routerLink]="['/@' + username]">
          My Articles
        </a>
      </li>

      <li class="nav-item">
        <a
          class="nav-link"
          [class.active]="favorites"
          [routerLink]="['/@' + username, 'favorites']"
        >
          Favorited Articles
        </a>
      </li>
    </ul>
  `,
})
export class ProfileTabsComponent {
  @Input() username = '';
  @Input() favorites = false;
}
