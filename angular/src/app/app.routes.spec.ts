import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment, provideRouter } from '@angular/router';

import { profileFavoritesMatcher, profileMatcher, routes } from './app.routes';
import { ArticleComponent } from './components/article/article.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { PlaceholderComponent } from './components/placeholder/placeholder.component';
import { RegisterComponent } from './components/register/register.component';
import { SettingsComponent } from './components/settings/settings.component';

const segments = (...paths: string[]): UrlSegment[] =>
  paths.map((path) => new UrlSegment(path, {}));

describe('routes', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    router = TestBed.inject(Router);
  });

  const resolve = async (url: string) => {
    await router.navigateByUrl(url);
    const route = router.routerState.snapshot.root.firstChild!;
    return { component: route.routeConfig!.component, params: route.params };
  };

  it('resolves every path from src/components/App.js', async () => {
    expect(await resolve('/')).toEqual({ component: HomeComponent, params: {} });
    expect(await resolve('/login')).toEqual({ component: LoginComponent, params: {} });
    expect(await resolve('/register')).toEqual({ component: RegisterComponent, params: {} });
    expect(await resolve('/editor')).toEqual({ component: PlaceholderComponent, params: {} });
    expect(await resolve('/editor/my-slug')).toEqual({
      component: PlaceholderComponent,
      params: { slug: 'my-slug' },
    });
    expect(await resolve('/article/my-slug')).toEqual({
      component: ArticleComponent,
      params: { id: 'my-slug' },
    });
    expect(await resolve('/settings')).toEqual({ component: SettingsComponent, params: {} });
    expect(await resolve('/@jane')).toEqual({
      component: PlaceholderComponent,
      params: { username: 'jane' },
    });
    expect(await resolve('/@jane/favorites')).toEqual({
      component: PlaceholderComponent,
      params: { username: 'jane' },
    });
  });

  it('sends unknown urls home, as the React Switch fell through to nothing', async () => {
    await router.navigateByUrl('/nope');
    expect(router.url).toBe('/');
  });

  it('only matches profile urls carrying the @ prefix', () => {
    expect(profileMatcher(segments('jane'))).toBeNull();
    expect(profileMatcher(segments('@'))).toBeNull();
    expect(profileMatcher(segments('@jane', 'favorites'))).toBeNull();
    expect(profileFavoritesMatcher(segments('@jane', 'articles'))).toBeNull();
    expect(profileFavoritesMatcher(segments('jane', 'favorites'))).toBeNull();
  });
});
