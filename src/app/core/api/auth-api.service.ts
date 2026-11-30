import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/employee.model';
import { LoginDummyResponse, RefreshTokenResponse } from '../models/dummyjson.model';

const TOKEN_EXPIRES_IN_MIN = 1;

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://dummyjson.com' // environment.apiBaseUrl
  
  // login(payload: LoginRequest): Observable<LoginResponse> {
  //   return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, payload);
  // }

  login(payload: LoginRequest): Observable<LoginDummyResponse> {

    const dummyPayload = {
      username: payload.username,
      password: payload.password,
      expiresInMins: TOKEN_EXPIRES_IN_MIN,
    }
     return this.http.post<LoginDummyResponse>(`${this.baseUrl}/auth/login`, dummyPayload);
  }

  refreshToken(refreshToken: string): Observable<RefreshTokenResponse> {
    return this.http.post<RefreshTokenResponse>(`${this.baseUrl}/auth/refresh`, {
      refreshToken,
      expiresInMins: TOKEN_EXPIRES_IN_MIN,
    });
  }

}
