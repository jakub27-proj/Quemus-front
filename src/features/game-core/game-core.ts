import {Component, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import { SpotifyPlayerService } from '../services/spotify-player-service';
import { ActivatedRoute } from '@angular/router';
import { Game } from '../../core/models/game';
import { GameService } from '../services/game-service';
import { Player } from '../../core/models/player';
import { SongCard } from "../song-card/song-card";
import { ActionService } from '../services/action-service';
import { switchMap, tap } from 'rxjs';
import { PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SongWrapper } from '../models/song-wrapper';

@Component({
  selector: 'app-game-core',
  imports: [SongCard, ReactiveFormsModule, FormsModule ],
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
  player: Player = {} as Player;
  songsViewList: (SongWrapper | null)[] = [];
  index: number = 0;
  guess = new FormControl('', Validators.required);
  isGuessButtonDisabled: boolean = false;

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
      this.game.currentSong = null;
    };
  }
  checkTitleOrArtist() {
    const player = this.findCurrentPlayersTurn();
    this.isGuessButtonDisabled = true;
    this.actionService.checkTitle(this.guess.value ?? "", this.game.game_ID, player.id).subscribe(value => {
      if(value) {
        console.log("title guess: " + value)
        player.specialTokens = player.specialTokens + 1;
      }
      else{
        this.actionService.checkArtist(this.guess.value ?? "", this.game.game_ID, player.id).subscribe(value => {
          if(value) {
            console.log("artist guess: " + value)
            player.specialTokens = player.specialTokens + 1;
          }
        })
      }
    })
  }


  getCenteredSongSlots(): (PlaylistedTrack<Track> | null)[] {
    let songs:(PlaylistedTrack<Track> | null)[] = (this.player?.songsList ?? []).slice();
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
}
