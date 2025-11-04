import {ChangeDetectorRef, Component, ElementRef, inject, OnDestroy, OnInit, Renderer2, ViewChild} from '@angular/core';
import { SpotifyPlayerService } from '../services/spotify-player-service';
import { ActivatedRoute } from '@angular/router';
import { Game } from '../../core/models/game';
import { GameService } from '../services/game-service';
import { Player } from '../../core/models/player';
import { SongCard } from "../song-card/song-card";
import { ActionService } from '../services/action-service';
import { firstValueFrom, of, Subscription, switchMap, tap } from 'rxjs';
import { PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SongWrapper } from '../models/song-wrapper';
import { PlayerBinding } from '../models/player-binding';
import { PlayerView } from "../player-view/player-view";
import { GameAction } from '../models/game-action';
import { BoardObject } from '../models/board-object';
import { GameToken } from '../token/game-token';
import { TimerBarComponent } from '../timer-bar-component/timer-bar-component';
import { NotificationService } from '../../core/services/notification-service';

@Component({
  selector: 'app-game-core',
  imports: [SongCard, ReactiveFormsModule, FormsModule, PlayerView, GameToken, TimerBarComponent],
  templateUrl: './game-core.html',
  styleUrl: './game-core.css'
})
export class GameCore implements OnInit, OnDestroy{
  @ViewChild('songList') songListRef!: ElementRef;
  @ViewChild('unknownSong') unknownSongRef!: ElementRef;
  @ViewChild(TimerBarComponent) timerBar!: TimerBarComponent;


  private spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  private gameService: GameService = inject(GameService);
  private actionService: ActionService = inject(ActionService);
  private notificationService: NotificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private keyListener: (() => void) | null = null;
  private renderer: Renderer2 = inject(Renderer2);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private subscription: Subscription | null = null;
  game: Game = {} as Game;
  currentPlayer: Player = {} as Player;
  songsViewList: (BoardObject | null)[] = [];
  index: number = 0;
  guess = new FormControl('', Validators.required);
  isGuessButtonDisabled: boolean = false;
  bindings: PlayerBinding[] = [];
  isWaitingForTokenUsage: boolean = false;
  actionList: GameAction[] = [];

  ngOnInit() {
    this.spotifyPlayerService.init();
    this.bindings = JSON.parse(sessionStorage.getItem('bindings') || '[]') as PlayerBinding[];
    this.setUpNewTurn();
    if (this.game.isOnline){
      this.subscription = this.notificationService.refresh$.subscribe(() => {
      this.gameService.getGameByID(this.game.game_ID).subscribe(game => this.game = game);
      })
    }
  }

  activateKeybindings() {
    this.keyListener = this.renderer.listen('window', 'keydown', (event: KeyboardEvent) => {
      console.log('Key pressed:', event.key);
      const bindingName = this.bindings.find(b => b.key === event.key)?.name;
      const player: Player | undefined = this.game.players.find(player => bindingName === player.name);
      const hasMadeAction: GameAction | undefined = this.actionList.find(action => action.player === player);
      if (player && !player.hasTurn && !hasMadeAction){
        this.actionService.useToken(this.game.game_ID, player.id).subscribe(value => {
          if(value){
            this.timerBar.stop();
            console.log(player)
            this.currentPlayer = player;
            this.isWaitingForTokenUsage = true;
            this.deactivateKeybindings();
            this.cdr.detectChanges();
          }
        })
      }
    });
  }

  deactivateKeybindings() {
    if (this.keyListener) {
      this.keyListener();
      this.keyListener = null;
    }
  }

  ngOnDestroy() {
    this.deactivateKeybindings();
    if(this.subscription) this.subscription?.unsubscribe();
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

  placeCardOrToken(component: string, isSong: boolean){
    const unknownCard = this.unknownSongRef.nativeElement.querySelector(component);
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
      const minusIndex = this.calculateIndexes()
      this.actionList.push({player: this.currentPlayer, index: this.index - minusIndex});
      document.body.removeChild(clone);
      if(isSong){
        const newSong: SongWrapper = {
        ...this.game.currentSong!,
        isHidden: true,
        backgroundColor: 'var(--accent-color)'
      };
        this.songsViewList.splice(this.index + 2, 0, new BoardObject(newSong));
        this.game.currentSong = null;
      }else{
        const boardObject: BoardObject = new BoardObject(null);
        boardObject.signTokenToPlayer(this.currentPlayer);
        this.songsViewList.splice(this.index + 2, 0, boardObject);
        this.currentPlayer.specialTokens = this.currentPlayer.specialTokens - 1
        this.isWaitingForTokenUsage = false;
      }
      this.currentPlayer = {} as Player;
      this.timerBar.start()
      this.enableTokenUsage();
      this.cdr.detectChanges();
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

  enableTokenUsage(){
    this.activateKeybindings();
    console.log("Key bindings enabled");
  }

  getCenteredSongSlots(): (BoardObject | null)[] {
    const boardObjects: (BoardObject | null)[] = (this.currentPlayer?.songsList ?? [])
    .filter((song): song is PlaylistedTrack<Track> => song !== null)
    .map((song) => new BoardObject(song));

    boardObjects.unshift(null,null);
    boardObjects.push(null,null)
    return boardObjects;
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
  disableTokenButton(){
    if(this.actionList.find(action => this.index === action.index)) return true;
    return false;
  }

  calculateIndexes(): number{
    let idx = 0;
    for(const action of this.actionList){
      if(action.index < this.index){
        idx += 1;
      }
    }
    console.log("minus idx " + idx)
    return idx;
  }


  async onTimerFinished() {
    for (const action of this.actionList) {
      let value: boolean;

      if (action.player.hasTurn) {
        value = await firstValueFrom(this.actionService.checkSong(action.index, this.game.game_ID, action.player.id));
      } else {
        value = await firstValueFrom(this.actionService.checkToken(action.index, this.game.game_ID, action.player.id));
      }

      console.log("Guess result:", value);

      if (value) {
        this.timerBar.reset();
        this.guess.reset();
        await this.spotifyPlayerService.stop();
        this.setUpNewTurn();
        return;
      }
    }
    await this.spotifyPlayerService.stop();
    this.timerBar.reset();
    this.guess.reset();
    this.actionService.newTurn(this.game.game_ID).subscribe(_ =>
    this.setUpNewTurn()
    );
  }


  private setUpNewTurn(){
    this.deactivateKeybindings()
    this.actionList = [];
    this.index = 0;
    this.isGuessButtonDisabled = false;
    this.isWaitingForTokenUsage = false;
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
      this.cdr.detectChanges();
    });
  }
}
