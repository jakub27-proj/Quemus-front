import {inject, Injectable} from '@angular/core';
import { StompService } from '../core/services/stomp-service';
import {filter, Subject, takeUntil} from 'rxjs';
import {GameNotification} from '../core/models/gameNotification';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private stompService: StompService = inject(StompService);
  private destroy$ = new Subject<void>();
  private router: Router = inject(Router);

  initialize() {
    this.stompService.gameMessages$.pipe(
      takeUntil(this.destroy$),
      filter(message => message !== null)
    ).subscribe({
      next: gameNotifiaction => this.handleNotification(gameNotifiaction),
      error: error => console.error('Error in game messages stream:', error)
    });
  }

  private handleNotification(notification: GameNotification) {
    try {
      switch (notification.type) {
        case 'REFRESH':
        case 'END':
          this.router.navigate([`end/${notification.message}`]);
          break;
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
