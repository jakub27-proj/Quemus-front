import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-kick-error',
  imports: [],
  templateUrl: './kick-error.html',
  styleUrl: './../../../shared/styles/error.css',
})
export class KickError {
  router: Router = inject(Router);
  return(){
    this.router.navigateByUrl("/");
  }
}
