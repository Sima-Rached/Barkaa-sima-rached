import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiErrorService } from './core/api-error.service';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  protected readonly apiErrors = inject(ApiErrorService);
  protected readonly menuOpen = signal(false);
  protected readonly accountOpen = signal(false);
  private readonly router = inject(Router);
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
    void this.router.navigate(['/'], { queryParams: { search: search || null } });
  }
}
