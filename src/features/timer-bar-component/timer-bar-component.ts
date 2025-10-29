import { Component, EventEmitter, input, output } from '@angular/core';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-timer-bar-component',
  imports: [],
  templateUrl: './timer-bar-component.html',
  styleUrl: './timer-bar-component.css'
})
export class TimerBarComponent {
  duration = input<number | undefined>();
  finished = output<void>();

  progress = 0;
  private tickRate = 100;
  private subscription: Subscription | null = null;
  private totalTicks = this.duration() ?? 10000 / this.tickRate;

  start() {
    if (this.subscription) return;
    this.subscription = interval(this.tickRate).subscribe(() => {
      this.progress += 100 / this.totalTicks;
      if (this.progress >= 100) {
        this.stop();
        this.finished.emit();
      }
    });
  }

  stop() {
    this.subscription?.unsubscribe();
    this.subscription = null;
  }

  reset() {
    this.stop();
    this.progress = 0;
  }

  ngOnDestroy() {
    this.stop();
  }

}
