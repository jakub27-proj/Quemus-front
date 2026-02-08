import {ChangeDetectorRef, Component, HostListener, inject, OnDestroy, OnInit} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormControl, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NotificationService } from '../../core/services/notification-service';
import { Subscription } from 'rxjs';
import { PlayerCreator } from '../../shared/player-creator';
import { StompService } from '../../core/services/stomp-service';
import { MatExpansionModule,  } from '@angular/material/expansion';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatInputModule } from '@angular/material/input';
import { MatCard } from "@angular/material/card";
import { AuthService } from '../../core/services/auth-service';
import { Player } from '../../core/models/player';


@Component({
  selector: 'app-game-create',
  imports: [ReactiveFormsModule, MatExpansionModule, MatSliderModule, MatSlideToggleModule, MatCard, MatInputModule],
  templateUrl: './game-create.html',
  styleUrl: './game-create.css'
})
export class CreateGame extends PlayerCreator implements OnDestroy, OnInit{
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private notificationService: NotificationService = inject(NotificationService);
  private stompService: StompService = inject(StompService);
  private subscription: Subscription | null = null;
  authService = inject(AuthService);
  router: Router = inject(Router);
  playlistLink = new FormControl('', [Validators.required, this.playlistLinkValidator()]);
  sanitizer = inject(DomSanitizer);
  safeUrl: SafeUrl = "";
  points: number = 3;
  ishost: boolean = false;
  isOnline: boolean = false;

  @HostListener('window:beforeunload', ['$event'])
  handleBeforeUnload(event: BeforeUnloadEvent): void {
    for (const binding of this.bindings) {
      this.gameService.removePlayer(this.game.game_ID, binding.name).subscribe();
    }
  }

  ngOnInit(){
    const param = this.route.snapshot.paramMap.get('id');
    let id: number = Number(param);
    this.gameService.getGameByID(id).subscribe(game => {
      this.game = game;
      this.ishost = this.authService.readDeviceID() === this.game.host_device_ID;
      if (this.game.playlist) {
        this.setImage(this.game.playlist.images[0].url);
      }
    })
    this.subscription = this.notificationService.refresh$.subscribe(type => {
    if(type === 'REFRESH'){
      this.gameService.getGameByID(this.game.game_ID).subscribe(game =>{
         this.game = game
        if (this.game.playlist) {
          this.setImage(this.game.playlist.images[0].url);
        }
      });
    }})
  }

  addPlaylist(){
    let link: string = this.playlistLink.value ?? "";
    if (!link) return;
    let index: number = link.lastIndexOf("/")
    this.gameService.setPlaylist(link.substring(index + 1) ?? "", this.game.game_ID).subscribe(value => {
      this.game = value;
      console.log(value);
      this.setImage(value.playlist.images[0].url);
    })
  }

  resetPlaylist(){
    this.gameService.resetPlaylist(this.game.game_ID).subscribe(value => {
      this.game = value;
    })
  }

  setImage(url: string) {
    if(!url.startsWith("https")) return;
    this.safeUrl = this.sanitizer.bypassSecurityTrustUrl(url);
    this.cdr.detectChanges();
  }

  startGame() {
    this.gameService.startGame(this.game.game_ID, this.points).subscribe(_ =>
      this.router.navigate([`game/${this.game.game_ID}`])
    );
  }

  playlistLinkValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.trim();
      if (!value) return null;

      const spotifyPattern = /^https?:\/\/open\.spotify\.com\/playlist\/[a-zA-Z0-9]+/;

      const valid = spotifyPattern.test(value);
      return valid ? null : { invalidPlaylistLink: true };
    };
  }

  backToTheMenu() {
    if(this.game.players.length === 0 || this.ishost) this.gameService.deleteGame(this.game?.game_ID ?? -1).subscribe();
    else {
      for (const binding of this.bindings) {
        this.gameService.removePlayer(this.game.game_ID, binding.name).subscribe();
      }
    }
    sessionStorage.clear();
    this.stompService.disconnect();
    this.router.navigate(['/']);
  }
  setOnline() {
    this.gameService.setOnline(this.game.game_ID).subscribe();
  }

  ngOnDestroy(){
  if(this.subscription) this.subscription?.unsubscribe();
  }

  removePlayer(player: Player) {
    this.gameService.removePlayer(this.game.game_ID, player.name).subscribe();
    this.game.players = this.game.players.filter(value => value.id !== player.id);
  }
}

