import { Component, input } from '@angular/core';
import { Player } from '../../core/models/player';

@Component({
  selector: 'app-token',
  imports: [],
  templateUrl: './token.html',
  styleUrl: './token.css'
})
export class Token {
  player = input<Player | undefined>();
}
