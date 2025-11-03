import { Component, inject, input, output } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-timer-bar-component',
  imports: [],
  templateUrl: './timer-bar-component.html',
  styleUrl: './timer-bar-component.css'
})
export class TimerBarComponent {
  duration = input<number | undefined>();
  finished = output<void>();
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  isVisible: boolean = false;

  progress = 0;
  private tickRate = 100;
  private subscription: Subscription | null = null;
  private totalTicks = this.duration() ?? 10000 / this.tickRate;

  start() {
    if (this.subscription) return;
    this.isVisible = true;
    this.subscription = interval(this.tickRate).subscribe(() => {
      this.progress += 100 / this.totalTicks;
      this.cdr.detectChanges();
      if (this.progress >= 100) {
        this.stop();
        this.finished.emit();
      }
    });
  }

  stop() {
    this.isVisible = false;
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
