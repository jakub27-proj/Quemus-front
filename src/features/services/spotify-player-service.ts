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
  await this.loadSpotifySDK();

  if (window.Spotify) {
    this.initializePlayer();
  } else {
    window.onSpotifyWebPlaybackSDKReady = () => {
      this.initializePlayer();
    };
  }
}

private async initializePlayer() {
  const token = await this.fetchAccessToken();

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

  this.player.addListener('initialization_error', ({ message }: { message: string }) => {
    console.error('❌ Initialization error:', message);
  });

  this.player.addListener('authentication_error', ({ message }: { message: string }) => {
    console.error('❌ Authentication error:', message);
  });

  this.player.addListener('account_error', ({ message }: { message: string }) => {
    console.error('❌ Account error:', message);
  });

  this.player.addListener('playback_error', ({ message }: { message: string }) => {
    console.error('❌ Playback error:', message);
  });

  this.player.connect().then((success: any) => {
    console.log('🔌 connect() result:', success ?? '');
  });
}

private async loadSpotifySDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[src="https://sdk.scdn.co/spotify-player.js"]');
    if (existingScript) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.onload = () => resolve();
    script.onerror = (err) => {
      console.error('❌ Błąd ładowania SDK:', err);
      reject(err);
    };
    document.body.appendChild(script);
  });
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

  async stop() {
  if (!this.deviceId) throw new Error('Player not ready');
  const token = await this.fetchAccessToken();

    await fetch(`https://api.spotify.com/v1/me/player/pause?device_id=${this.deviceId}`, {
      method: 'PUT',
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
