import { Component, inject } from '@angular/core';
import { GameService } from '../services/game-service';
import { Game } from '../../core/models/game';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormControl, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-game-create',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './game-create.html',
  styleUrl: './game-create.css'
})
export class CreateGame {
  private isOnline: boolean | null = null; 
  private gameService: GameService = inject(GameService);
  private route = inject(ActivatedRoute);
  router: Router = inject(Router);
  playerName = new FormControl('', Validators.required);
  playlistLink = new FormControl('', [Validators.required, playlistLinkValidator()]);
  sanitizer = inject(DomSanitizer);
  safeUrl: SafeUrl = "";
  game: Game = {} as Game;


  ngOnInit(){
    const param = this.route.snapshot.paramMap.get('isonline');
    this.isOnline = param === 'true';
    console.log("Create online game " + this.isOnline)
    this.gameService.createGame(this.isOnline ?? false, 1000).subscribe(value => {
      console.log(value);
      this.game = value
    });
  }

  join(){
    this.gameService.joinGame(this.playerName.value ?? "", this.game.game_ID).subscribe(value => {
      console.log("Join Game: " + value);
      this.game = value;
    })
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
      console.log("Playlist: " + this.game.playlist)
    })
  }
  setImage(url: string) {
    if(!url.startsWith("https")) return;
    this.safeUrl = this.sanitizer.bypassSecurityTrustUrl(url);
    console.log("Safe url: " + url)
  }

  startGame() {
    console.log("Start Game: " + this.game.game_ID);
    this.gameService.startGame(this.game.game_ID).subscribe(_ => 
      this.router.navigate([`game/${this.game.game_ID}`])
    );
  }
}

export function playlistLinkValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value?.trim();
    if (!value) return null;

    const spotifyPattern = /^https?:\/\/open\.spotify\.com\/playlist\/[a-zA-Z0-9]+/;

    const valid = spotifyPattern.test(value);
    return valid ? null : { invalidPlaylistLink: true };
  };
}

