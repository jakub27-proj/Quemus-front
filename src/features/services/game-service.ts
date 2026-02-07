import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Game } from '../../core/models/game';
import { AuthService } from '../../core/services/auth-service';

@Injectable({
  providedIn: 'root'
})
export class GameService {
   http: HttpClient = inject(HttpClient);
   private authService = inject(AuthService);

   createGame(isOnline: boolean, maxTurns: number){
    let params = new HttpParams()
    .set('deviceId', this.authService.readDeviceID() ?? "")
    .set('isOnline', isOnline)
    .set('turns', maxTurns);
    return this.http.post<Game>("/api/game/create", null, {params});
   }

   joinGame(name: string, game_ID: number){
    let params = new HttpParams()
    .set('deviceId', this.authService.readDeviceID() ?? "")
    .set('game_ID', game_ID)
    .set('name', name);
    return this.http.get<Game>("/api/game/join", {params})
   }

   setPlaylist(playlist_ID: string, game_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID)
    .set('playlist_ID', playlist_ID);
    return this.http.post<Game>("/api/game/setplaylist", null, {params});
   }

   resetPlaylist(game_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID);
    return this.http.delete<Game>("/api/game/resetplaylist", {params});
   }

   startGame(game_ID: number, points: number) {
    let params = new HttpParams()
    .set('game_ID', game_ID)
    .set('points', points);
    return this.http.get<Game>("/api/game/start", {params})
   }

   getGameByID(game_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID);
    return this.http.get<Game>("/api/game", {params})
   }

   deleteGame(game_ID: number) {
      let params = new HttpParams()
      .set('game_ID', game_ID);
      return this.http.delete("/api/game",{params});
   }

   setOnline(game_ID: number){
    return this.http.put("/api/game/online", game_ID);
   }

   removePlayer(game_ID: number, name: string){
    let params = new HttpParams()
    .set('game_ID', game_ID)
    .set('name', name)
    return this.http.delete("api/game/remove/player",{params});
   }
}
