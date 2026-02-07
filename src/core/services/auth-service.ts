import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../enivronment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  http: HttpClient = inject(HttpClient);

  isLoggedIn() {
  return this.http
    .get<{ loggedIn: boolean }>(`${environment.backendUrl}/api/auth/session`)
    .pipe(map(res => res.loggedIn)); 
  }
  login() {
    return this.http.get(`${environment.backendUrl}/api/auth/login`);
  }
  getDeviceID() {
    return this.http.get(`${environment.backendUrl}/api/auth/device`, { responseType: 'text' as 'text' });
  }
  readDeviceID(): string | null{
    return sessionStorage.getItem("device_id");
  }
}
