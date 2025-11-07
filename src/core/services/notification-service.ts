import {inject, Injectable} from '@angular/core';
import { StompService } from './stomp-service';
import {filter, Subject, takeUntil} from 'rxjs';
import { Router } from '@angular/router';
import { GameNotification } from '../models/gameNotification';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private stompService: StompService = inject(StompService);
  private destroy$ = new Subject<void>();
  private router: Router = inject(Router);
  private refreshSubject = new Subject<String>();
  refresh$ = this.refreshSubject.asObservable();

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
        case 'START':
          this.router.navigate([`game/${notification.message}`])
          break;
        case 'REFRESH':
          this.refreshSubject.next('REFRESH');
          break;
        case 'REFRESH_ACTIONS':
          this.refreshSubject.next('REFRESH_ACTIONS');
          break;
        case 'TIME_START':
          this.refreshSubject.next('TIME_START');
          break;
        case 'TIME_STOP':
          this.refreshSubject.next('TIME_STOP');
          break;
        case 'END':
          this.router.navigate([`end/${notification.message}`]);
          this.stompService.disconnect();
          this.destroy();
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
