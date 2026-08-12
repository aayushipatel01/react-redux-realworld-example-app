import { Injectable } from '@angular/core';

const JWT_KEY = 'jwt';

/** Angular equivalent of the module-level `token` variable and `setToken` in src/agent.js. */
@Injectable({ providedIn: 'root' })
export class JwtService {
  private token: string | null = null;

  setToken(token: string | null): void {
    this.token = token;
  }

  getToken(): string | null {
    return this.token;
  }

  saveToken(token: string): void {
    window.localStorage.setItem(JWT_KEY, token);
    this.setToken(token);
  }

  destroyToken(): void {
    window.localStorage.setItem(JWT_KEY, '');
    this.setToken(null);
  }

  getStoredToken(): string | null {
    return window.localStorage.getItem(JWT_KEY) || null;
  }
}
