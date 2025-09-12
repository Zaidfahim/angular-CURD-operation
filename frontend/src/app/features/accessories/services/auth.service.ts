import { Injectable } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class AuthService {
  private TOKEN_KEY = 'auth.token';
  private ROLES_KEY = 'auth.roles'; // JSON string array

  // ---- Public API used by guards ----
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasAnyRole(required: string[]): boolean {
    if (!required?.length) return true; 
    const userRoles = this.getRoles();
    return required.some(r => userRoles.includes(r));
  }

  setSession(token: string, roles: string[] = []) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.ROLES_KEY, JSON.stringify(roles));
  }

  clearSession() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.ROLES_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRoles(): string[] {
    try {
      const raw = localStorage.getItem(this.ROLES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }
}
