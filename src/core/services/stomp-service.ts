import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Client } from '@stomp/stompjs';
import { GameNotification } from '../models/gameNotification';

@Injectable({
  providedIn: 'root'
})
export class StompService {
  private stompClient: Client;
  private connected = false;
  private subscriptions: { [gameId: number]: any } = {};

  public gameMessages$ = new BehaviorSubject<GameNotification | null>(null);
  public connectionStatus$ = new BehaviorSubject<boolean>(false);

  constructor() {
    this.stompClient = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      debug: (str) => {
        console.log('STOMP: ', str);
      },

      onConnect: () => {
        console.log('✅ STOMP connected via WebSocket');
        this.connected = true;
        this.connectionStatus$.next(true);
      },

      onDisconnect: () => {
        console.log('❌ STOMP disconnected');
        this.connected = false;
        this.connectionStatus$.next(false);
      },

      onStompError: (frame) => {
        console.error('STOMP error:', frame.headers['message']);
        console.error('Additional details:', frame.body);
      }
    });
  }

  connect() {
    if (!this.connected && this.stompClient) {
      try {
        this.stompClient.activate();
        console.log('🔄 Attempting WebSocket connection...');
      } catch (error) {
        console.error('Failed to activate STOMP client:', error);
      }
    }
  }

  subscribeToGame(game_ID: number) {
    if (!this.connected || !this.stompClient) {
      console.warn('Cannot subscribe - not connected to WebSocket');
      return;
    }

    const topic = `/topic/game/${game_ID}`;

    if (this.subscriptions[game_ID]) {
      this.unsubscribeFromGame(game_ID);
    }

    this.subscriptions[game_ID] = this.stompClient.subscribe(topic, (message) => {
      try {
        const notification: GameNotification = JSON.parse(message.body);
        console.log('📨 Received WebSocket message:', notification);
        this.gameMessages$.next(notification);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });

    console.log(`🎮 Subscribed to ${topic}`);
  }

  sendNotification(gameId: number, notification: Notification) {
    if (this.connected && this.stompClient) {
      const destination = `/app/game/${gameId}/sendMessage`;

      this.stompClient.publish({
        destination: destination,
        body: JSON.stringify(notification)
      });

      console.log(`📤 Sent notification via WebSocket to ${destination}`, notification);
    } else {
      console.warn('Cannot send notification - WebSocket not connected');
    }
  }

  unsubscribeFromGame(gameId: number) {
    if (this.subscriptions[gameId]) {
      this.subscriptions[gameId].unsubscribe();
      delete this.subscriptions[gameId];
      console.log(`🧹 Unsubscribed from /topic/game/${gameId}`);
    }
  }

  disconnect() {
    if (this.stompClient) {
      Object.keys(this.subscriptions).forEach(gameId => {
        this.unsubscribeFromGame(Number(gameId));
      });

      this.stompClient.deactivate();
      console.log('👋 STOMP WebSocket disconnected');
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  setBrokerURL(url: string) {
    this.stompClient.configure({
      brokerURL: url
    });
  }
}
