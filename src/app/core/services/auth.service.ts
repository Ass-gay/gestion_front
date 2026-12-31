import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoginResponse } from '../models/api-response.model';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = environment.apiUrl;

  private readonly tokenKey = 'boutiquegest_token';
  private readonly userKey = 'boutiquegest_user';

  /**
   * Retourne le stockage uniquement lorsqu'il est disponible
   * dans le navigateur.
   */
  private getStorage(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  login(credentials: {
    email: string;
    password: string;
  }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/auth/login`,
      credentials
    ).pipe(
      tap(response => {
        const storage = this.getStorage();

        if (!storage) {
          return;
        }

        storage.setItem(this.tokenKey, response.data.token);

        storage.setItem(
          this.userKey,
          JSON.stringify(response.data.user)
        );
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {}).pipe(
      tap(() => this.clearSession())
    );
  }

  getToken(): string | null {
    return this.getStorage()?.getItem(this.tokenKey) ?? null;
  }

  getUser(): User | null {
    const storage = this.getStorage();

    if (!storage) {
      return null;
    }

    const user = storage.getItem(this.userKey);

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user) as User;
    } catch {
      storage.removeItem(this.userKey);
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  clearSession(): void {
    const storage = this.getStorage();

    if (!storage) {
      return;
    }

    storage.removeItem(this.tokenKey);
    storage.removeItem(this.userKey);
  }
}
