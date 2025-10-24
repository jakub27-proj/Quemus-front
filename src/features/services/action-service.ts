import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { PlaylistedTrack, Track } from "@spotify/web-api-ts-sdk";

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
}