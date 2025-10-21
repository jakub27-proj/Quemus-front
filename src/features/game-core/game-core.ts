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

@Component({
  selector: 'app-game-core',
  imports: [SongCard],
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
  songs4: (PlaylistedTrack<Track> | null)[] = [];
  index: number = 0;

  ngOnInit() {
    this.spotifyPlayerService.init();

    const gameId = Number(this.route.snapshot.paramMap.get('id'));

    this.gameService.getGameByID(gameId).pipe(
      tap(game => {
        this.game = game;
        this.player = this.findCurrentPlayersTurn();
        this.songs4 = this.getCenteredSongSlots();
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

  getCenteredSongSlots(): (PlaylistedTrack<Track> | null)[] {
    console.log(this.player?.songsList)
    const maxSlots = 4;
    const songs = this.player?.songsList ?? [];
    const filled = songs.slice(this.index, this.index + maxSlots);
    const emptySlots = maxSlots - filled.length;

    const leftPadding = Math.floor(emptySlots / 2);
    const rightPadding = emptySlots - leftPadding;

    return [
      ...Array(leftPadding).fill(null),
      ...filled,
      ...Array(rightPadding).fill(null)
    ];
  }
}
