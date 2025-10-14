import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Game } from '../../core/models/game';

@Injectable({
  providedIn: 'root'
})
export class GameService {
   http: HttpClient = inject(HttpClient);

   createGame(isOnline: boolean, maxTurns: number){
    let params = new HttpParams()
    .set('isOnline', isOnline)
    .set('turns', maxTurns);
    return this.http.post<Game>("/api/game/create",{params});
   }
}
