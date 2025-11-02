import {Component, inject} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule, ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import {GameService} from '../services/game-service';
import {Game} from '../../core/models/game';
import {Router} from '@angular/router';
import {WebsocketService} from '../../core/services/websocket-service';
import {NotificationService} from '../notification-service';

@Component({
  selector: 'app-join-game',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './join-game.html',
  styleUrl: './join-game.css'
})
export class JoinGame {
  game: Game | null = null;
  private router: Router = inject(Router);
  private notificationService:NotificationService = inject(NotificationService);
  private websocketService:WebsocketService = inject(WebsocketService);
  private gameService: GameService = inject(GameService);
  joinForm: FormGroup = new FormGroup({
    gameID: new FormControl('', Validators.required),
  })
  nameForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, this.nameValidator()])
  })
  submitJoinForm() {
    this.gameService.getGameByID( this.joinForm.get('gameID')?.value ?? -1).subscribe( value => {
      this.game = value
    })
  }

  submitNameForm() {
    this.gameService.joinGame(this.nameForm.get('name')?.value ?? "", this.game?.game_ID ?? -1).subscribe( value => {
      this.websocketService.connect();
      this.websocketService.subscribeToGame(value.game_ID);
      this.notificationService.initialize();

      this.router.navigate([`create/${value.game_ID}`]);
    })
  }

  nameValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.trim();
      if (!value) return null;
      const alreadyUsed = this.game!.players.some(player => player.name === value);
      return alreadyUsed ? {nameTaken: true} : null;
    };
  }
}
