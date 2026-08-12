import { HttpClient } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

/** Same base URL as `API_ROOT` in src/agent.js; injectable so tests can override it. */
export const API_ROOT = new InjectionToken<string>('API_ROOT', {
  providedIn: 'root',
  factory: () => environment.apiRoot,
});

/**
 * Angular equivalent of the `requests` object in src/agent.js. HttpClient already
 * unwraps the response body, which is what `responseBody = res => res.body` did.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly apiRoot = inject(API_ROOT);

  get<T>(url: string): Observable<T> {
    return this.http.get<T>(`${this.apiRoot}${url}`);
  }

  post<T>(url: string, body: unknown = {}): Observable<T> {
    return this.http.post<T>(`${this.apiRoot}${url}`, body);
  }

  put<T>(url: string, body: unknown = {}): Observable<T> {
    return this.http.put<T>(`${this.apiRoot}${url}`, body);
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(`${this.apiRoot}${url}`);
  }
}
