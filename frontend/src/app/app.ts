import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiErrorService } from './core/api-error.service';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';
import { CartDrawerComponent } from './shared/cart-drawer.component';

@Component({
  selector: 'app-root',
  imports: [CartDrawerComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  protected readonly apiErrors = inject(ApiErrorService);
  protected readonly menuOpen = signal(false);
  protected readonly accountOpen = signal(false);
  protected readonly cartOpen = signal(false);
  private readonly router = inject(Router);
  protected readonly announcements = [
    'Au moins 30 % de remise sur chaque offre',
    'Un seul panier pour plusieurs commerçants',
    'Retrait en boutique ou livraison',
    'Les invendus frais de votre quartier',
    'Moins de gaspillage, plus d’économies',
  ];

  constructor() {
    // Toute navigation (lien du panier, « Commander »…) referme le panier coulissant.
    this.router.events
      .pipe(filter((event) => event instanceof NavigationStart), takeUntilDestroyed())
      .subscribe(() => this.cartOpen.set(false));
  }

  protected openCart() {
    this.menuOpen.set(false);
    this.accountOpen.set(false);
    this.cartOpen.set(true);
  }
  protected toggleMenu() {
    this.accountOpen.set(false);
    this.menuOpen.update((open) => !open);
  }

  protected toggleAccount() {
    this.menuOpen.set(false);
    this.accountOpen.update((open) => !open);
  }

  protected closeAccount() {
    this.accountOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected closeAll() {
    this.menuOpen.set(false);
    this.accountOpen.set(false);
    this.cartOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent) {
    const target = event.target as Element | null;
    if (!target?.closest('.account-menu')) this.accountOpen.set(false);
    if (!target?.closest('.menu-toggle, .menu-panel')) this.menuOpen.set(false);
  }

  protected closeMenu() {
    this.menuOpen.set(false);
  }

  protected search(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const search = new FormData(form).get('search')?.toString().trim() ?? '';
    this.closeMenu();
    void this.router.navigate(['/marketplace'], { queryParams: { search: search || null } });
  }
}
