import { Component, inject } from '@angular/core';
import { GameService } from '../services/game-service';
import { Game } from '../../core/models/game';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { PlayerBinding } from '../models/player-binding';
import {WebsocketService} from '../../core/services/websocket-service';
import {switchMap} from 'rxjs';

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
  private stompService = inject(WebsocketService)
  router: Router = inject(Router);
  playerForm = new FormGroup({
    name: new FormControl('', [Validators.required,this.nameValidator()]),
    binding: new FormControl('', [Validators.required, this.bindingValidator()])
  });
  playlistLink = new FormControl('', [Validators.required, this.playlistLinkValidator()]);
  sanitizer = inject(DomSanitizer);
  safeUrl: SafeUrl = "";
  game: Game = {} as Game;
  bindings: PlayerBinding[] = [];

  ngOnInit(){
    const param = this.route.snapshot.paramMap.get('id');
    let id: number = Number(param);
    this.gameService.getGameByID(id).subscribe(game => {
      this.game = game;
    })
  }

  join(){
    const name = this.playerForm.get('name')?.value ?? "";
    this.gameService.joinGame(name, this.game.game_ID).subscribe(value => {
      console.log("Join Game: " + value);
      this.bindings.push({name: name, key: this.playerForm.get('binding')?.value ?? ""})
      sessionStorage.setItem('bindings', JSON.stringify(this.bindings))
      this.game = value;
      this.playerForm.get('name')?.setValue("");
      this.playerForm.get('binding')?.setValue("");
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

  checkIfNameAlreadyExists(): boolean{
     for(const player of this.game.players){
          if (player.name === this.playerForm.value) return true;
        }
        return false;
  }

  captureKey(event: KeyboardEvent) {
  event.preventDefault();
  const key = event.key;
  this.playerForm.get('binding')?.setValue(key);

  console.log('Przypisano klawisz:', key);
  }

  bindingValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value?.trim();
    if (!value) return null;
    const alreadyUsed = this.bindings.some(playerBind => playerBind.key === value);
    return alreadyUsed ? { bindingTaken: true } : null;
    };
  }

  nameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value?.trim();
    if (!value) return null;
    const alreadyUsed = this.game.players.some(player => player.name === value);
    return alreadyUsed ? { nameTaken: true } : null;
  };
  }
  playlistLinkValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value?.trim();
    if (!value) return null;

    const spotifyPattern = /^https?:\/\/open\.spotify\.com\/playlist\/[a-zA-Z0-9]+/;

    const valid = spotifyPattern.test(value);
    return valid ? null : { invalidPlaylistLink: true };
  };}
}

