import { Component, inject } from '@angular/core';
import { GameService } from '../services/game-service';
import { Game } from '../../core/models/game';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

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
  playerName = new FormControl('', Validators.required);
  playlistLink = new FormControl('', Validators.required);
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
    this.gameService.setPlaylist(this.playlistLink.value ?? "", this.game.game_ID).subscribe(value => {
      this.game = this.game;
      console.log("Add Playlist: " + value);
    })
  }
}
