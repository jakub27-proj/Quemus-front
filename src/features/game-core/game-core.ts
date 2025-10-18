import { Component, inject } from '@angular/core';
import { SpotifyPlayerService } from '../services/spotify-player-service';
import { ActivatedRoute } from '@angular/router';
import { Game } from '../../core/models/game';
import { GameService } from '../services/game-service';
import { Player } from '../../core/models/player';

@Component({
  selector: 'app-game-core',
  imports: [],
  templateUrl: './game-core.html',
  styleUrl: './game-core.css'
})
export class GameCore {
  spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  gameService: GameService = inject(GameService);
  private route = inject(ActivatedRoute);
  game: Game = {} as Game;

  constructor() {
    const param = this.route.snapshot.paramMap.get('id');
    let numb: number = Number(param);
    this.gameService.getGameByID(numb).subscribe(value => {
      this.game = value;
    })
  }
  
  findCurrentPlayersTurn(): string{
    for(const player of this.game.players){
      if (player.hasTurn) return player.name
    }
    return "";
  }
}
