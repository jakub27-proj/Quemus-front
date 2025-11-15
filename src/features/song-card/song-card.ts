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

  song = input<Track | undefined>();
  isHidden = input<boolean>();
  spotifyPlayerService: SpotifyPlayerService = inject(SpotifyPlayerService);
  shouldLoopArtist = false;
  shouldLoopTitle = false;
  private resizeObserver!: ResizeObserver;
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  private initResizeObserver() {
    if (this.artistsContainer?.nativeElement && this.cardContainer.nativeElement && !this.isHidden()) {
    this.resizeObserver = new ResizeObserver(() => {
      this.adjustScrollAreaHeight();
    });
    this.resizeObserver.observe(this.artistsContainer.nativeElement);
    }
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private adjustScrollAreaHeight() {
    const title = this.titleRef.nativeElement.clientHeight;
    const space = this.cardHeader.nativeElement.scrollHeight;
    this.shouldLoopTitle = title > space - 16;
    console.log(this.song()?.name + " " + this.shouldLoopTitle)

    const artist = this.artistsContainer.nativeElement.clientHeight;
    const artistSpace = this.scrollArea.nativeElement.scrollHeight;
    this.shouldLoopArtist = artist > artistSpace;
    this.cdr.detectChanges();
  }
}
