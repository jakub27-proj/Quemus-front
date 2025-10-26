import { Component, input } from '@angular/core';
import { Player } from '../../core/models/player';
import { PlayerBinding } from '../models/player-binding';

@Component({
  selector: 'app-player-view',
  imports: [],
  templateUrl: './player-view.html',
  styleUrl: './player-view.css'
})
export class PlayerView {
 player = input<Player | undefined>();
 
 getBinding(){
  const bindings: PlayerBinding[] = JSON.parse(sessionStorage.getItem('bindings') || '[]') as PlayerBinding[];
  for(const playerbind of bindings){
    if(playerbind.name == this.player()?.name){
      return playerbind.key;
    }
  }
  return ""
 }
}
