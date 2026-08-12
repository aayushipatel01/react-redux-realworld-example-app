import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';

import { appLoad, logout } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { HeaderComponent } from './header.component';

const user = { email: 'a@b.c', token: 'jwt-token', username: 'u', image: 'avatar.png' };

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let store: Store;

  const links = (): { text: string; href: string | null }[] =>
    Array.from(fixture.nativeElement.querySelectorAll('a.nav-link')).map((link) => ({
      text: (link as HTMLAnchorElement).textContent!.trim(),
      href: (link as HTMLAnchorElement).getAttribute('href'),
    }));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([]), provideStore({ auth: authReducer, common: commonReducer })],
    });
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
  });

  it('shows the brand and the logged-out nav when there is no currentUser', () => {
    expect(fixture.nativeElement.querySelector('.navbar-brand').textContent.trim()).toBe('conduit');
    expect(links()).toEqual([
      { text: 'Home', href: '/' },
      { text: 'Sign in', href: '/login' },
      { text: 'Sign up', href: '/register' },
    ]);
  });

  it('shows the logged-in nav with the profile link and avatar once a user is loaded', () => {
    store.dispatch(appLoad({ token: user.token, payload: { user } }));
    fixture.detectChanges();

    expect(links()).toEqual([
      { text: 'Home', href: '/' },
      { text: 'New Post', href: '/editor' },
      { text: 'Settings', href: '/settings' },
      { text: 'u', href: '/@u' },
    ]);
    expect(fixture.nativeElement.querySelector('img.user-pic').getAttribute('src')).toBe(
      'avatar.png',
    );
  });

  it('falls back to the logged-out nav after logout', () => {
    store.dispatch(appLoad({ token: user.token, payload: { user } }));
    fixture.detectChanges();
    store.dispatch(logout());
    fixture.detectChanges();

    expect(links().map((link) => link.text)).toEqual(['Home', 'Sign in', 'Sign up']);
  });
});
