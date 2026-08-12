import { AsyncPipe, NgIf } from '@angular/common';
import { Component, Input, OnChanges, OnDestroy, SimpleChanges, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import { Profile, User } from '../../core/models';
import {
  followUserRequested,
  profileFavoritesPageLoadedRequested,
  profileFavoritesPageUnloaded,
  profilePageLoadedRequested,
  profilePageUnloaded,
  unfollowUserRequested,
} from '../../store/profile.actions';
import { selectCurrentUser, selectProfile } from '../../store/selectors';
import { FollowUserButtonComponent } from './follow-user-button.component';
import { ProfileTabsComponent } from './profile-tabs.component';

interface ProfileViewModel {
  profile: Profile | null;
  currentUser: User | null;
  isUser: boolean;
}

/**
 * Ported from src/components/Profile.js and src/components/ProfileFavorites.js, which was a
 * subclass differing only in which endpoint it loaded and which tab it marked active; the
 * `favorites` route data flag replaces the subclass.
 */
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterLink, FollowUserButtonComponent, ProfileTabsComponent],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnChanges, OnDestroy {
  private readonly store = inject(Store);

  /** Both supplied by the router's component input binding (`username` param, route data). */
  @Input() username = '';
  @Input() favorites = false;

  readonly vm$: Observable<ProfileViewModel> = combineLatest([
    this.store.select(selectProfile),
    this.store.select(selectCurrentUser),
  ]).pipe(
    map(([profile, currentUser]) => ({
      profile,
      currentUser,
      isUser: !!currentUser && !!profile && profile.username === currentUser.username,
    })),
  );

  /** React loaded in `componentWillMount`; a route change recreates the component here. */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['username'] && !changes['favorites']) {
      return;
    }

    this.store.dispatch(
      this.favorites
        ? profileFavoritesPageLoadedRequested({ username: this.username })
        : profilePageLoadedRequested({ username: this.username }),
    );
  }

  onFollow(username: string): void {
    this.store.dispatch(followUserRequested({ username }));
  }

  onUnfollow(username: string): void {
    this.store.dispatch(unfollowUserRequested({ username }));
  }

  ngOnDestroy(): void {
    this.store.dispatch(
      this.favorites ? profileFavoritesPageUnloaded() : profilePageUnloaded(),
    );
  }
}
