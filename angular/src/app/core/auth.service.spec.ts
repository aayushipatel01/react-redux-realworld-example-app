import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_ROOT } from './api.service';
import { AuthService } from './auth.service';
import { JwtService } from './jwt.service';
import { tokenInterceptor } from './token.interceptor';

const ROOT = 'https://conduit.productionready.io/api';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  let jwt: JwtService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        { provide: API_ROOT, useValue: ROOT },
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    jwt = TestBed.inject(JwtService);
  });

  afterEach(() => {
    jwt.setToken(null);
    http.verify();
  });

  it('posts login credentials the same way agent.Auth.login did', () => {
    auth.login('a@b.c', 'pw').subscribe();
    const req = http.expectOne(`${ROOT}/users/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ user: { email: 'a@b.c', password: 'pw' } });
    expect(req.request.headers.has('authorization')).toBe(false);
    req.flush({});
  });

  it('posts registration the same way agent.Auth.register did', () => {
    auth.register('u', 'a@b.c', 'pw').subscribe();
    const req = http.expectOne(`${ROOT}/users`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ user: { username: 'u', email: 'a@b.c', password: 'pw' } });
    req.flush({});
  });

  it('puts the user on save and gets the current user', () => {
    auth.save({ email: 'a@b.c' }).subscribe();
    const put = http.expectOne(`${ROOT}/user`);
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ user: { email: 'a@b.c' } });
    put.flush({});

    auth.current().subscribe();
    const get = http.expectOne(`${ROOT}/user`);
    expect(get.request.method).toBe('GET');
    get.flush({});
  });

  it('attaches the Token authorization header when a jwt is set', () => {
    jwt.setToken('jwt-token');
    auth.current().subscribe();
    const req = http.expectOne(`${ROOT}/user`);
    expect(req.request.headers.get('authorization')).toBe('Token jwt-token');
    req.flush({});
  });
});
