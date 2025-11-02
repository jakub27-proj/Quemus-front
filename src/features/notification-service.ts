import {inject, Injectable} from '@angular/core';
import {WebsocketService} from '../core/services/websocket-service';
import {filter, Subject, takeUntil} from 'rxjs';
import {Notification} from '../core/models/notification';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private websocketService: WebsocketService = inject(WebsocketService);
  private destroy$ = new Subject<void>();

  initialize() {
    this.websocketService.gameMessages$.pipe(
      takeUntil(this.destroy$),
      filter(message => message !== null)
    ).subscribe({
      next: notification => this.handleNotification(notification!),
      error: error => console.error('Error in game messages stream:', error)
    });
  }

  private handleNotification(notification: Notification) {
    try {
      switch (notification.type) {
        case 'REFRESH':

        case 'END':

        default:
          console.warn('Unhandled notification type:', notification.type);
      }
    } catch (error) {
      console.error('Error handling notification:', error, notification);
    }
  }


  destroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
