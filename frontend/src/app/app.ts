import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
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
  private readonly router = inject(Router);
  protected readonly isLanding = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects === '/' || event.urlAfterRedirects.startsWith('/?')),
      startWith(this.router.url === '/' || this.router.url.startsWith('/?')),
    ),
    { initialValue: this.router.url === '/' || this.router.url.startsWith('/?') },
  );

  protected toggleMenu() {
    this.menuOpen.update((open) => !open);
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
