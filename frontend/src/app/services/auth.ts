import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

interface AuthResponse {
  message: string;
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private http = inject(HttpClient);

  private apiUrl = 'https://studentwallet-backend-khvn.onrender.com/api/auth';

  private token = signal<string | null>(
    localStorage.getItem('token')
  );

  // Register a new user
  register(username: string, email: string, password: string) {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/register`,
      {
        username,
        email,
        password
      }
    );
  }

  // Login an existing user
  login(email: string, password: string) {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      {
        email,
        password
      }
    ).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        this.token.set(response.token);
      })
    );
  }

  // Logout the current user
  logout() {
    localStorage.removeItem('token');
    this.token.set(null);
  }

  // Retrieve authentication token
  getToken(): string | null {
    return this.token();
  }

  // Check whether the user has an unexpired token
  isLoggedIn(): boolean {
    const token = this.token();

    if (!token) {
      return false;
    }

    try {
      const payload = JSON.parse(
        atob(token.split('.')[1]
          .replace(/-/g, '+')
          .replace(/_/g, '/'))
      );

      return payload.exp * 1000 > Date.now();

    } catch {
      return false;
    }
  }
}