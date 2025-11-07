import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { PlaylistedTrack, Track } from "@spotify/web-api-ts-sdk";
import { map } from "rxjs";
import { Game } from "../../core/models/game";
import { GameAction } from "../../core/models/game-action";

@Injectable({
  providedIn: 'root'
})
export class ActionService {
   http: HttpClient = inject(HttpClient);

   setNextSongToGuess(game_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID);
    return this.http.get<PlaylistedTrack<Track>>("/api/action/setsong", {params})
   }
   
   checkTitle(guess: string, game_ID: number, player_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID)
    .set('player_ID', player_ID)
    .set('title', guess);
    return this.http.get<string>("/api/action/check/title", {params: params, responseType: 'text' as 'json'}).pipe(
    map(response => response === 'true')
    );
   }

   checkArtist(guess: string, game_ID: number, player_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID)
    .set('player_ID', player_ID)
    .set('name', guess);
    return this.http.get("/api/action/check/artist", {params: params, responseType: 'text' as 'json'}).pipe(
    map(response => response === 'true')
    );
   }
   executeActions(game_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID);
     return this.http.get<Game>("/api/action/execute/action", {params})
   }

   addAction(game_ID: number, action: GameAction){
    let params = new HttpParams()
    .set('game_ID', game_ID);
     return this.http.put<GameAction[]>("/api/action/add/action", action, {params})
   }

   useToken(game_ID: number, player_ID: number){
    let params = new HttpParams()
    .set('game_ID', game_ID)
    .set('player_ID', player_ID);
    return this.http.get<string>("/api/action/use/token", {params: params, responseType: 'text' as 'json'}).pipe(
    map(response => response === 'true')
    );
   }
}