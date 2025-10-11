import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('QueMus');
  router: Router = inject(Router);
  
  goTo(route: String){
    this.router.navigate([`${route}`]);
  }

}
