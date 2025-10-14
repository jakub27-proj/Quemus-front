import { Component, inject, input } from '@angular/core';
import { GameService } from '../services/game-service';
import { Game } from '../../core/models/game';

@Component({
  selector: 'app-game-create',
  imports: [],
  templateUrl: './game-create.html',
  styleUrl: './game-create.css'
})
export class CreateGame {
  isOnline = input<boolean>();
  gameService: GameService = inject(GameService);
  game: Game = {} as Game;
  
  ngAfterInit(){
    this.gameService.createGame(this.isOnline() ?? false, 1000).subscribe(value => this.game = value);
  }
}
