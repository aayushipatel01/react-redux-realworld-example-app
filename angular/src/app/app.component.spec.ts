import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { API_ROOT } from './core/api.service';
import { JwtService } from './core/jwt.service';
import { tokenInterceptor } from './core/token.interceptor';
import { authEffects } from './store/auth.effects';
import { authReducer } from './store/auth.reducer';
import { commonReducer } from './store/common.reducer';

const ROOT = 'https://conduit.productionready.io/api';
const user = { email: 'a@b.c', token: 'jwt-token', username: 'u' };

describe('AppComponent', () => {
  let http: HttpTestingController;

  const createComponent = () => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        provideStore({ auth: authReducer, common: commonReducer }),
        provideEffects(authEffects),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture;
  };

  afterEach(() => window.localStorage.removeItem('jwt'));

  it('loads the current user with the stored jwt before rendering routed content', () => {
    window.localStorage.setItem('jwt', 'jwt-token');
    const fixture = createComponent();

    expect(fixture.nativeElement.querySelector('app-header')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeNull();

    const request = http.expectOne(`${ROOT}/user`);
    expect(request.request.headers.get('authorization')).toBe('Token jwt-token');
    expect(TestBed.inject(JwtService).getToken()).toBe('jwt-token');
    request.flush({ user });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('u');
  });

  it('renders without calling /user when no jwt is stored', () => {
    const fixture = createComponent();
    fixture.detectChanges();

    http.expectNone(`${ROOT}/user`);
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Sign in');
  });
});
