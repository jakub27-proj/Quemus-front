import { Component, inject, input, OnInit } from '@angular/core';
import { Game } from '../../core/models/game';
import { Player } from '../../core/models/player';
import { GameService } from '../services/game-service';

@Component({
  selector: 'app-end-game',
  imports: [],
  templateUrl: './end-game.html',
  styleUrl: './end-game.css'
})
export class EndGame implements OnInit{
  game = input<Game | undefined>();
  gameService: GameService = inject(GameService);
  sortedPlayers: Player[] = [];

  ngOnInit(){
    this.sortPlayers();
    this.gameService.deleteGame(this.game()?.game_ID ?? -1).subscribe();
  }

  sortPlayers(){
    this.sortedPlayers = this.game()?.players ?? [];
    this.sortedPlayers.sort((a, b) => b.points - a.points);
  }
}
