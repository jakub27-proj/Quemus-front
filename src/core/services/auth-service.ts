import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  http: HttpClient = inject(HttpClient);

    isLoggedIn() {
  return this.http
    .get<{ loggedIn: boolean }>('/api/auth/session')
    .pipe(map(res => res.loggedIn)); 
}
}
