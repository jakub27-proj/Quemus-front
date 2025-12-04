import { ChangeDetectorRef, Component, ElementRef, inject, input, ViewChild } from '@angular/core';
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
  @ViewChild('artistsContainer', { read: ElementRef }) artistsContainer!: ElementRef;
  @ViewChild('scrollArea', { read: ElementRef }) scrollArea!: ElementRef;
  @ViewChild('cardHeader', { read: ElementRef }) cardHeader!: ElementRef;
  @ViewChild('cardContent', { read: ElementRef }) cardContent!: ElementRef;
  @ViewChild('titleRef') titleRef!: ElementRef;
  cardContainer!: ElementRef;
  @ViewChild('cardContainer', { read: ElementRef }) 
  set cardContainerSetter(el: ElementRef | undefined) {
    if (!el) return;
    this.cardContainer = el;
    this.initResizeObserver(); 
}
  shouldLoopArtist = false;
  shouldLoopTitle = false;
  song = input<Track | undefined>();
  isHidden = input<boolean| undefined>();
  spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  private resizeObserver!: ResizeObserver;
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  private initResizeObserver() {
    if (!this.isHidden()) {
      this.resizeObserver = new ResizeObserver(() => {
        this.adjustScrollAreaHeight();
      });
      this.resizeObserver.observe(this.cardContainer.nativeElement);
    }
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  adjustScrollAreaHeight() {
    const title = this.titleRef.nativeElement.clientHeight;
    const space = this.cardHeader.nativeElement.scrollHeight;
    this.shouldLoopTitle = title > space - 16;

    const artistContent = this.artistsContainer.nativeElement.scrollHeight;
    const artistSpace = this.scrollArea.nativeElement.clientHeight;   
    this.shouldLoopArtist = artistContent > artistSpace;
    console.log(this.song()?.name + "\n Artist: " + this.shouldLoopArtist + `, Content: ${artistContent}, Space ${artistSpace}`  +
    "\n Title: " + this.shouldLoopTitle + `, Content: ${title}, Space: ${space - 16}`)
    this.cdr.detectChanges();
  }
}
