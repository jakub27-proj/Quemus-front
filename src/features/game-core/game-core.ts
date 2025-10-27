import {Component, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import { SpotifyPlayerService } from '../services/spotify-player-service';
import { ActivatedRoute } from '@angular/router';
import { Game } from '../../core/models/game';
import { GameService } from '../services/game-service';
import { Player } from '../../core/models/player';
import { SongCard } from "../song-card/song-card";
import { ActionService } from '../services/action-service';
import { of, switchMap, tap } from 'rxjs';
import { PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SongWrapper } from '../models/song-wrapper';
import { PlayerBinding } from '../models/player-binding';
import { PlayerView } from "../player-view/player-view";
import { GameAction } from '../models/game-action';

@Component({
  selector: 'app-game-core',
  imports: [SongCard, ReactiveFormsModule, FormsModule, PlayerView],
  templateUrl: './game-core.html',
  styleUrl: './game-core.css'
})
export class GameCore implements OnInit {
  @ViewChild('songList') songListRef!: ElementRef;
  @ViewChild('unknownSong') unknownSongRef!: ElementRef;

  spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  gameService: GameService = inject(GameService);
  actionService: ActionService = inject(ActionService);
  private route = inject(ActivatedRoute);
  game: Game = {} as Game;
  currentPlayer: Player = {} as Player;
  songsViewList: (SongWrapper | null)[] = [];
  index: number = 0;
  guess = new FormControl('', Validators.required);
  isGuessButtonDisabled: boolean = false;
  bindings: PlayerBinding[] = [];
  isWaitingForTokenUsage: boolean = false;
  actionList: GameAction[] = [];

  ngOnInit() {
    this.spotifyPlayerService.init();
    this.bindings = JSON.parse(sessionStorage.getItem('bindings') || '[]') as PlayerBinding[];
    const gameId = Number(this.route.snapshot.paramMap.get('id'));

    this.gameService.getGameByID(gameId).pipe(
      tap(game => {
        this.game = game;
        this.currentPlayer = this.findCurrentPlayersTurn();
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

  placeCard(){
    const unknownCard = this.unknownSongRef.nativeElement.querySelector('app-song-card');
    const targetContainer = this.songListRef.nativeElement;

    if (!unknownCard || !targetContainer) return;

    const rect1 = unknownCard.getBoundingClientRect();
    const rect2 = targetContainer.getBoundingClientRect();

    const clone = unknownCard.cloneNode(true) as HTMLElement;
    document.body.appendChild(clone);

    clone.style.position = 'absolute';
    clone.style.top = rect1.top + 'px';
    clone.style.left = rect1.left + 'px';
    clone.style.zIndex = '1000';
    clone.style.margin = '0';
    clone.style.transition = 'transform 0.5s ease-in-out';

    const dy = (rect2.top + rect2.height / 2) - (rect1.top + rect1.height / 2);
    unknownCard.style.visibility = 'hidden';
    clone.animate(
      [
        { transform: 'translate(0, 0)', opacity: 1 },
        { transform: `translateY(${dy}px)`, opacity: 0.8 }
      ],
      {
        duration: 700,
        easing: 'ease-in-out'
      }
    ).onfinish = () => {
      const newSong: SongWrapper = {
        ...this.game.currentSong!,
        isHidden: true,
        backgroundColor: 'var(--accent-color)'
      };
      document.body.removeChild(clone);
      this.songsViewList.splice(this.index + 2, 0, newSong);
      this.actionList.push({player: this.currentPlayer, index: this.index + 2})
      this.game.currentSong = null;
    };
  }
  checkTitleOrArtist() {
  const player = this.findCurrentPlayersTurn();
  this.isGuessButtonDisabled = true;

  this.actionService.checkTitle(this.guess.value ?? "", this.game.game_ID, player.id).pipe(
    switchMap(value => {
      console.log("title guess:", value);
      if (value) {
        player.specialTokens += 1;
        return of(false);
      } else {
        return this.actionService.checkArtist(this.guess.value ?? "", this.game.game_ID, player.id);
      }
    })
  ).subscribe(value => {
    if (value) {
      console.log("artist guess:", value);
      player.specialTokens += 1;
    }
  });
  }
  checkIfPlayerIsHere(): boolean {
    if(this.bindings.some(player => player.name === this.currentPlayer.name)) {
      return true;
    }
    return false;
  }

  getCenteredSongSlots(): (PlaylistedTrack<Track> | null)[] {
    let songs:(PlaylistedTrack<Track> | null)[] = (this.currentPlayer?.songsList ?? []).slice();
    songs.unshift(null,null);
    songs.push(null,null)
    console.log("View:")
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

  placeToken() {
    this.actionService.useToken(this.index, this.game.game_ID, this.currentPlayer.id).subscribe();
  }
}
