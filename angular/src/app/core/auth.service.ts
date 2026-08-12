import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { User, UserResponse } from './models';

/** Angular equivalent of the `Auth` object in src/agent.js. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);

  current(): Observable<UserResponse> {
    return this.api.get<UserResponse>('/user');
  }

  login(email: string, password: string): Observable<UserResponse> {
    return this.api.post<UserResponse>('/users/login', { user: { email, password } });
  }

  register(username: string, email: string, password: string): Observable<UserResponse> {
    return this.api.post<UserResponse>('/users', { user: { username, email, password } });
  }

  save(user: Partial<User>): Observable<UserResponse> {
    return this.api.put<UserResponse>('/user', { user });
  }
}
