import { Component, input } from '@angular/core';
import { Player } from '../../core/models/player';

@Component({
  selector: 'app-game-token',
  imports: [],
  templateUrl: './token.html',
  styleUrl: './token.css'
})
export class GameToken {
  player = input<Player | undefined>();
  
  ngOnInit(){
    console.log("Creating token vis")
  }
}

