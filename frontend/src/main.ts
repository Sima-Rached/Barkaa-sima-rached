import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Polices décoratives (logo arabe) chargées par le navigateur et non par le build :
// le build ne dépend ainsi d'aucun accès réseau à Google Fonts.
const fontLink = document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&family=Cairo:wght@800&display=swap';
document.head.appendChild(fontLink);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
