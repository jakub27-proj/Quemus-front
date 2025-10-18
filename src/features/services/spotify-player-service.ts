import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SpotifyPlayerService {
  private player: any;
  private deviceId: string | null = null;
  public isReady$ = new BehaviorSubject<boolean>(false);
  http: HttpClient = inject(HttpClient);

  async init() {
    const token = await this.fetchAccessToken();

    window.onSpotifyWebPlaybackSDKReady = () => {
      this.player = new window.Spotify.Player({
        name: 'QueMus Spotify Player',
        getOAuthToken: async (cb: (token: string) => void) => {
          const token = await this.fetchAccessToken();
          cb(token);
        },
        volume: 0.5,
      });

      this.player.addListener('ready', ({ device_id }: any) => {
        console.log('✅ Player ready:', device_id);
        this.deviceId = device_id;
        this.isReady$.next(true);
      });

      this.player.connect();
    };
  }

  async play(uri: string) {
  if (!this.deviceId) throw new Error('Player not ready');
  const token = await this.fetchAccessToken();

  await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${this.deviceId}`, {
    method: 'PUT',
    body: JSON.stringify({ uris: [uri] }),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    });
  }

  private async fetchAccessToken(){
    const res = await firstValueFrom(this.http.get<{ access_token: string }>('/api/auth/token', { withCredentials: true }));
    return res.access_token;
  }
}
