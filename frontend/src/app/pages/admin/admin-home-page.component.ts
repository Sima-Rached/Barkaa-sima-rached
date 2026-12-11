import { Component } from '@angular/core';
import { AdminNavComponent } from '../../shared/admin-nav.component';
import { AdminDashboardComponent } from '../admin-dashboard.component';

@Component({
  selector: 'app-admin-home-page',
  imports: [AdminNavComponent, AdminDashboardComponent],
  template: `
    <section class="admin-page">
      <p class="eyebrow">Administration</p>
      <h1>Tableau de bord</h1>
      <app-admin-nav />
      <app-admin-dashboard />
    </section>
  `,
  styles: `
    :host { display: block; }
    .admin-page { width: min(100% - 2.5rem, var(--container)); margin: 0 auto; padding: 2.5rem 0 3.5rem; display: grid; gap: 1rem; }
    h1 { margin: 0; font-size: clamp(2rem, 4.5vw, 3rem); letter-spacing: -.03em; }
    .eyebrow { margin: 0; }
  `,
})
export class AdminHomePageComponent {}
