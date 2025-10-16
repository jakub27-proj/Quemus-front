import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('QueMus');
  router: Router = inject(Router);
  isInTheMenu: boolean = false;
  
  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.isInTheMenu = event.url === '/';
      });
  }
  goTo(route: string){
    this.router.navigate([`online/${route}`]);
  
  }

}
