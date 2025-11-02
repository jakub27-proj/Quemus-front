import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {Notification} from '../models/notification';

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private websocket: WebSocket | null = null;
  private connected = false;
  private subscriptions: { [gameId: number]: any } = {};

  public gameMessages$ = new BehaviorSubject<Notification | null>(null);
  public connectionStatus$ = new BehaviorSubject<boolean>(false);

  constructor() {
    this.initializeWebSocket();
  }

  private initializeWebSocket() {
    this.websocket = new WebSocket('ws://localhost:8080/ws');

    this.websocket.onopen = () => {
      console.log('✅ WebSocket connected');
      this.connected = true;
      this.connectionStatus$.next(true);
    };

    this.websocket.onclose = () => {
      console.log('❌ WebSocket disconnected');
      this.connected = false;
      this.connectionStatus$.next(false);
    };

    this.websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.websocket.onmessage = (message) => {
      this.handleIncomingMessage(message);
    };
  }

  private handleIncomingMessage(message: MessageEvent) {
    try {
      const notification: Notification = JSON.parse(message.data);
      console.log('📨 Received WebSocket message:', notification);
      this.gameMessages$.next(notification);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  connect() {
    if (!this.connected && this.websocket) {
      try {
        if (this.websocket.readyState === WebSocket.CLOSED) {
          this.initializeWebSocket();
        }
        console.log('🔄 WebSocket connection attempted');
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
      }
    }
  }

  subscribeToGame(gameId: number) {
    if (!this.connected || !this.websocket) {
      console.warn('Cannot subscribe - not connected to WebSocket');
      return;
    }
    if (this.subscriptions[gameId]) {
      this.unsubscribeFromGame(gameId);
    }
    this.subscriptions[gameId] = {
      gameId: gameId,
      timestamp: Date.now()
    };

    console.log(`🎮 Subscribed to game ${gameId}`);
  }

  sendNotification(gameId: number, notification: Notification) {
    if (this.connected && this.websocket) {
      const destination = `/app/game/${gameId}/sendMessage`;

      const message = {
        destination: destination,
        body: JSON.stringify(notification)
      };
      this.websocket.send(JSON.stringify(message));
      console.log(`📤 Sent notification via WebSocket to ${destination}`, notification);
    } else {
      console.warn('Cannot send notification - WebSocket not connected');
    }
  }

  unsubscribeFromGame(gameId: number) {
    if (this.subscriptions[gameId]) {
      delete this.subscriptions[gameId];
      console.log(`🧹 Unsubscribed from game ${gameId}`);
    }
  }

  disconnect() {
    if (this.websocket) {
      Object.keys(this.subscriptions).forEach(gameId => {
        this.unsubscribeFromGame(Number(gameId));
      });

      this.websocket.close();
      this.websocket = null;
      console.log('👋 WebSocket disconnected');
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  setBrokerURL(url: string) {
    this.disconnect();
  }
}
