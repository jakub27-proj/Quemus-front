import { Component, inject, OnInit } from '@angular/core';
import { Game } from '../../core/models/game';
import { Player } from '../../core/models/player';
import { GameService } from '../services/game-service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-end-game',
  imports: [],
  templateUrl: './end-game.html',
  styleUrl: './end-game.css'
})
export class EndGame implements OnInit{
  gameService: GameService = inject(GameService);
  sortedPlayers: Player[] = [];
  private router: Router = inject(Router);
  private route = inject(ActivatedRoute);
  game: Game = {} as Game;

  ngOnInit(){
    const param = this.route.snapshot.paramMap.get('id');
    let id: number = Number(param);
    this.gameService.getGameByID(id).subscribe(game => {
      this.game = game;
      this.sortPlayers();
    })
  }

  sortPlayers(){
    this.sortedPlayers = this.game?.players ?? [];
    this.sortedPlayers.sort((a, b) => b.points - a.points);
  }
  
  backToTheMenu() {
    this.gameService.deleteGame(this.game?.game_ID ?? -1).subscribe();
    this.router.navigate(['']).then(() => {
      window.location.reload();
    });
    sessionStorage.clear();
  
  }
}
