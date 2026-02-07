import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import {filter, take} from 'rxjs';
import {StompService} from '../services/stomp-service';
import {GameService} from '../../features/services/game-service';
import {NotificationService} from '../services/notification-service';
import { AuthService } from '../services/auth-service';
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
  private stompService: StompService = inject(StompService);
  private authService: AuthService = inject(AuthService);
  private notificationService: NotificationService = inject(NotificationService);
  isInTheMenu: boolean = false;

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.isInTheMenu = event.url === '/';
      });
  }

  ngOnInit() {
    this.authService.getDeviceID().subscribe(value => {
      sessionStorage.setItem("device_id", value)
    })
  }
  createGame(){
    console.log("Create online game")
    this.gameService.createGame(false, 1000).subscribe(value => {
      if(value){
        this.stompService.connect();
       this.stompService.connectionStatus$.pipe(
        filter(isConnected => isConnected), 
        take(1)                             
      )
      .subscribe(() => {
        this.stompService.subscribeToGame(value.game_ID);
        this.notificationService.initialize();
      });
      }
      this.router.navigate([`create/${value?.game_ID ?? -1}`]);
    })
  }
  joinGame(){
    this.router.navigate([`join`]);
  }

}
