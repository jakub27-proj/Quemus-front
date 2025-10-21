import { Component, inject, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Track } from '@spotify/web-api-ts-sdk';
import { SpotifyPlayerService } from '../services/spotify-player-service';

@Component({
  selector: 'app-song-card',
  imports: [MatCardModule],
  templateUrl: './song-card.html',
  styleUrl: './song-card.css',
  standalone: true
})
export class SongCard {
  song = input<Track | undefined>();
  isHidden = input<boolean | undefined>();
  spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  
  constructor(){
    this.spotifyPlayerService.init()
  }
  
  ngOnInit(){
    console.log(this.song())
  }
}
