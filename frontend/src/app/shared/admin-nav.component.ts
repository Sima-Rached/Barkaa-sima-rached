import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Onglets de l’espace administrateur. */
@Component({
  selector: 'app-admin-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="admin-nav" aria-label="Administration">
      <a routerLink="/admin" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">Vue d’ensemble</a>
      <a routerLink="/admin/sellers" routerLinkActive="is-active">Commerçants</a>
      <a routerLink="/admin/categories" routerLinkActive="is-active">Catégories</a>
      <a routerLink="/seller/offers" routerLinkActive="is-active">Toutes les offres</a>
    </nav>
  `,
  styles: `
    :host { display: block; }
    .admin-nav { display: flex; flex-wrap: wrap; gap: .4rem; padding: .35rem; border: 1px solid var(--line); border-radius: var(--radius-full); background: var(--surface); width: fit-content; max-width: 100%; }
    .admin-nav a { padding: .5rem 1rem; border-radius: var(--radius-full); color: var(--ink-soft); font-size: .9rem; font-weight: 600; text-decoration: none; }
    .admin-nav a:hover { background: var(--surface-2); }
    .admin-nav a.is-active { background: var(--brand); color: #fff; }
  `,
})
export class AdminNavComponent {}
