import {Component, inject} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule, 
  Validators
} from '@angular/forms';
import {Router} from '@angular/router';
import {StompService} from '../../core/services/stomp-service';
import {NotificationService} from '../../core/services/notification-service';
import { filter, switchMap, take } from 'rxjs';
import { PlayerCreator } from '../../shared/PlayerCreator';

@Component({
  selector: 'app-join-game',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './join-game.html',
  styleUrl: './../game-create/game-create.css'
})
export class JoinGame extends PlayerCreator {
  isGame: boolean = false;
  private router: Router = inject(Router);
  private notificationService:NotificationService = inject(NotificationService);
  private stompService: StompService = inject(StompService);
  joinForm: FormGroup = new FormGroup({
  game_ID: new FormControl('', Validators.required),
  })

  constructor(){
    super();
  }

  submitJoinForm() {
    const id = this.joinForm.get('game_ID')?.value;
    this.gameService.getGameByID(Number(id)).subscribe( value => {
      if (value.canJoin){
        this.game = value
        this.isGame = true;
      }
    })
  }

  submitNameForm() {
    this.gameService.setOnline(this.game?.game_ID ?? -1).subscribe(() => {
    this.join()
    this.stompService.connect();
     this.stompService.connectionStatus$.pipe(
            filter(isConnected => isConnected), 
            take(1)                             
          )
          .subscribe(() => {
            this.stompService.subscribeToGame(this.game.game_ID);
            this.notificationService.initialize();
            this.router.navigate([`create/${this.game.game_ID}`]);
          });
  });
  }
}
