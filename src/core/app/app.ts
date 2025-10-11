import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('QueMus');
  router: Router = inject(Router);
  isInTheMenu: boolean = true;
  
  goTo(route: String){
    this.router.navigate([`${route}`]);
    this.isInTheMenu = false;
  }

}
