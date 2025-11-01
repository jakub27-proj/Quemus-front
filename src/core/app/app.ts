import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import {StompService} from '../services/stomp-service';
import {GameService} from '../../features/services/game-service';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('QueMus');
  router: Router = inject(Router);
  private gameService: GameService = inject(GameService);
  isInTheMenu: boolean = false;

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.isInTheMenu = event.url === '/';
      });
  }
  createGame(){
    console.log("Create online game")
    this.gameService.createGame(false, 1000).subscribe(value => {
      console.log(value);
      this.router.navigate([`create/${value.game_ID}`]);
    })
  }
  joinGame(){}

}
