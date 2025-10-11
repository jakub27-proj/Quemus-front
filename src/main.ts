import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './core/app/app.config';
import { App } from './core/app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
