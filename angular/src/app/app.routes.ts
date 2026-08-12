import { Routes, UrlMatchResult, UrlSegment } from '@angular/router';

import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { PlaceholderComponent } from './components/placeholder/placeholder.component';
import { ProfileComponent } from './components/profile/profile.component';
import { RegisterComponent } from './components/register/register.component';
import { SettingsComponent } from './components/settings/settings.component';

/**
 * React Router matched `/@:username` with the `@` inside the segment, which Angular's path
 * syntax cannot express (a parameter always spans a whole segment), so the prefix is
 * stripped by a matcher instead.
 */
export function profileMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  const [first] = segments;

  if (segments.length !== 1 || !first.path.startsWith('@') || first.path === '@') {
    return null;
  }

  return {
    consumed: segments,
    posParams: { username: new UrlSegment(first.path.slice(1), {}) },
  };
}

export function profileFavoritesMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments.length !== 2 || segments[1].path !== 'favorites') {
    return null;
  }

  const profile = profileMatcher(segments.slice(0, 1));

  return profile && { consumed: segments, posParams: profile.posParams };
}

/** Ported from the `Switch` in src/components/App.js. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'editor', component: PlaceholderComponent, data: { title: 'New Post' } },
  { path: 'editor/:slug', component: PlaceholderComponent, data: { title: 'Edit Article' } },
  // React named this param `:id`, but the value is the article slug.
  { path: 'article/:id', component: PlaceholderComponent, data: { title: 'Article' } },
  { path: 'settings', component: SettingsComponent },
  {
    matcher: profileFavoritesMatcher,
    component: ProfileComponent,
    data: { title: 'Favorited Articles', favorites: true },
  },
  {
    matcher: profileMatcher,
    component: ProfileComponent,
    data: { title: 'Profile', favorites: false },
  },
  { path: '**', redirectTo: '' },
];
