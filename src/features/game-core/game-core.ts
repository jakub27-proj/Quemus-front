import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewChild
} from '@angular/core';
import { SpotifyPlayerService } from '../services/spotify-player-service';
import { ActivatedRoute } from '@angular/router';
import { Game } from '../../core/models/game';
import { GameService } from '../services/game-service';
import { Player } from '../../core/models/player';
import { SongCard } from "../song-card/song-card";
import { ActionService } from '../services/action-service';
import { firstValueFrom, of, Subscription, switchMap } from 'rxjs';
import { PlaylistedTrack, Track } from '@spotify/web-api-ts-sdk';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SongWrapper } from '../models/song-wrapper';
import { PlayerBinding } from '../models/player-binding';
import { PlayerView } from "../player-view/player-view";
import { GameAction } from '../../core/models/game-action';
import { BoardObject } from '../models/board-object';
import { GameToken } from '../token/game-token';
import { TimerBarComponent } from '../timer-bar-component/timer-bar-component';
import { NotificationService } from '../../core/services/notification-service';
import { StompService } from '../../core/services/stomp-service';
import { NotificationType } from '../../core/models/notification-type';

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

  private stompService: StompService = inject(StompService);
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

  @HostListener('window:unload')
  handleUnload(): void {
    for( const binding of this.bindings ) {
      this.gameService.removePlayer(this.game.game_ID, binding.name).subscribe();
    }
  }

  ngOnInit() {
    this.spotifyPlayerService.init();
    const gameId = Number(this.route.snapshot.paramMap.get('id'));
    this.gameService.getGameByID(gameId).subscribe(value => {
      this.game = value;
      this.bindings = JSON.parse(sessionStorage.getItem('bindings') || '[]') as PlayerBinding[];
      this.setUpNewTurn();
    })

    this.subscription = this.notificationService.refresh$.subscribe(type => {
      if(type === 'REFRESH'){
        this.gameService.getGameByID(this.game.game_ID).subscribe(game => {
          this.game = game
          this.onTimerFinished();
        });
      }
      else if (type === 'REFRESH_ACTIONS') {
        this.actionService.getActions(this.game.game_ID).subscribe(actions => {
          this.game.actions = actions;
          let idx = actions[actions.length - 1].index;
          if (actions.length !== 1) idx = idx + 1
          this.index = idx + this.calculateIndexes();
          this.placeCardOrToken(actions.length === 1);
          this.game.currentSong = null;
        })
      }
      else if (type === 'UNLOCKED_BY_PLAYER'){
        this.enableTokenUsage();
      }
      else if (!isNaN(Number(type))) {
        this.deactivateKeybindings();
        this.timerBar.stop();
        this.currentPlayer = this.game.players.find(player => player.id === Number(type)) ?? {} as Player;
        this.isWaitingForTokenUsage = true;
      }
      this.cdr.detectChanges();
    })
  }

  activateKeybindings() {
    this.deactivateKeybindings();
    this.keyListener = this.renderer.listen('window', 'keydown', (event: KeyboardEvent) => {
      console.log('Key pressed:', event.key);
      const bindingName = this.bindings.find(b => b.key === event.key)?.name;
      const player: Player | undefined = this.game.players.find(player => bindingName === player.name);
      const hasMadeAction: GameAction | undefined = this.game.actions.find(action => action.player === player);
      if (player && !player.hasTurn && !hasMadeAction){
        this.actionService.useToken(this.game.game_ID, player.id).subscribe(value => {
          if(this.game.online && value){
            this.stompService.sendNotification(this.game.game_ID, {type: NotificationType.LOCKED_BY_PLAYER, message: `${player.id}`});
            this.deactivateKeybindings();
          }
          else if(value) {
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
      console.log("Bindings disabled")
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

  placeCardOrToken(isSong: boolean){
    const component: String = this.currentPlayer.hasTurn ? 'app-song-card' : 'app-game-token';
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
      if (this.checkIfPlayerIsHere()){
        this.actionService.addAction(this.game.game_ID, {player: this.currentPlayer, index: this.index - minusIndex}).subscribe(value => {
          this.game.actions = value
        })
      }
      document.body.removeChild(clone);
      if(isSong){
        const newSong: SongWrapper = {
          ...this.game.currentSong!,
          isHidden: true,
          backgroundColor: 'var(--accent-color)'
        };
        this.songsViewList.splice(this.index + 2, 0, new BoardObject(newSong));
        this.game.currentSong = null;
      }else {
        const boardObject: BoardObject = new BoardObject(null);
        boardObject.signTokenToPlayer(this.currentPlayer);
        this.songsViewList.splice(this.index + 2, 0, boardObject);
        this.currentPlayer.specialTokens = this.currentPlayer.specialTokens - 1
        this.isWaitingForTokenUsage = false;
      }
      if(this.game.online && this.checkIfPlayerIsHere()) {
        this.stompService.sendNotification(this.game.game_ID, {type: NotificationType.UNLOCKED_BY_PLAYER, message: `${String(this.currentPlayer.id)}`});
      }
      this.currentPlayer = {} as Player;
      this.enableTokenUsage();
      this.cdr.detectChanges();
    }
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
    return this.bindings.some(player => player.name === this.currentPlayer.name);
  }

  enableTokenUsage(){
    this.activateKeybindings();
    this.timerBar.start()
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
    return this.index == 0;

  }

  validateRight() {
    return this.index == this.songsViewList.length - 4;

  }
  disableTokenButton(){
    if(this.game.actions.find(action => this.index === action.index)) return true;
    return !!this.game.actions.find(action => this.index === action.index + 1);
  }

  calculateIndexes(): number{
    let idx = 0;
    for(const action of this.game.actions){
      if(action.index < this.index){
        idx += 1;
      }
    }
    return idx;
  }

  async onTimerFinished() {
    await this.spotifyPlayerService.stop();

    const value = await firstValueFrom(this.actionService.executeActions(this.game.game_ID));
    const card = this.songsViewList.find(obj => obj?.songWrapper?.isHidden);
    if (card?.songWrapper && card.songWrapper.isHidden) {
      this.deactivateKeybindings();
      card.songWrapper.isHidden = false;
      this.cdr.detectChanges();
      await this.sleep(3000);
    }
    this.game = value;
    console.log(value);
    this.timerBar.reset();
    this.guess.reset();
    this.setUpNewTurn();
    this.cdr.detectChanges();
  }

  sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private setUpNewTurn(){
    this.deactivateKeybindings();
    this.index = 0;
    this.isGuessButtonDisabled = false;
    this.isWaitingForTokenUsage = false;
    this.currentPlayer = this.findCurrentPlayersTurn();
    this.songsViewList = this.getCenteredSongSlots();
  }
}
