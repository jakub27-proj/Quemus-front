import { Component, inject} from '@angular/core';
import { SpotifyPlayerService } from '../services/spotify-player-service';
import { ActivatedRoute } from '@angular/router';
import { Game } from '../../core/models/game';
import { GameService } from '../services/game-service';
import { Player } from '../../core/models/player';
import { SongCard } from "../song-card/song-card";
import { ActionService } from '../services/action-service';
import { switchMap, tap } from 'rxjs';
import { PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-game-core',
  imports: [SongCard, ReactiveFormsModule],
  templateUrl: './game-core.html',
  styleUrl: './game-core.css'
})
export class GameCore{
  spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  gameService: GameService = inject(GameService);
  actionService: ActionService = inject(ActionService);
  private route = inject(ActivatedRoute);
  game: Game = {} as Game;
  player: Player = {} as Player;
  songsViewList: (PlaylistedTrack<Track> | null)[] = [];
  index: number = 0;
  guess = new FormControl('', Validators.required);

  ngOnInit() {
    this.spotifyPlayerService.init();

    const gameId = Number(this.route.snapshot.paramMap.get('id'));

    this.gameService.getGameByID(gameId).pipe(
      tap(game => {
        this.game = game;
        this.player = this.findCurrentPlayersTurn();
        this.songsViewList = this.getCenteredSongSlots();
      }),
      switchMap(game => this.actionService.setNextSongToGuess(game.game_ID))
    ).subscribe( value => {
      this.game.currentSong = value;
    });
  }
  
  findCurrentPlayersTurn(): Player{
    for(const player of this.game.players){
      if (player.hasTurn) return player
    }
    return {} as Player;
  }

  isFormValid(){
    return this.guess.invalid;
  }
  

  getCenteredSongSlots(): (PlaylistedTrack<Track> | null)[] {
    let songs:(PlaylistedTrack<Track> | null)[] = (this.player?.songsList ?? []).slice();
    songs.unshift(null,null);
    songs.push(null,null)
    console.log("VIew:")
    console.log(songs)
    return songs;
  }
  goLeft() {
    this.index -= 1;
  }

  goRight() {
    this.index += 1;
  }

  validateLeft() {
    if(this.index == 0) return true;
    return false;
  }

  validateRight() {
    if(this.index == this.songsViewList.length - 4) return true;
    return false;
  }
}
