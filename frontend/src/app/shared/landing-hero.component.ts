import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Offer } from '../core/models';
import { DiscountPipe } from './pipes/discount.pipe';
import { TimeLeftPipe } from './pipes/time-left.pipe';

@Component({
  selector: 'app-landing-hero',
  imports: [DecimalPipe, DiscountPipe, RouterLink, TimeLeftPipe],
  template: `
    <section class="hero butter-band" aria-labelledby="hero-title">
      <div class="hero__copy">
        <p class="hero__logo" lang="ar" dir="rtl">بركة</p>
        <h1 id="hero-title">Les invendus frais de votre quartier, <span class="hero__hand">à prix réduit.</span></h1>
        <p class="hero__lead">
          Boulangeries, épiceries et restaurants proposent leurs produits du jour avec au moins
          30&nbsp;% de remise. Réservez en ligne, récupérez en boutique ou faites-vous livrer.
        </p>

        <form class="hero__search" role="search" (submit)="submit($event)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
          <label class="sr-only" for="hero-search">Que cherchez-vous ?</label>
          <input id="hero-search" name="heroSearch" autocomplete="off" placeholder="Pain, fruits, pâtisserie…" />
          <button class="button button--primary" type="submit">Trouver</button>
        </form>

        <dl class="hero__stats">
          <div><dt>Offres actives</dt><dd>{{ offerCount() }}</dd></div>
          <div><dt>Commerces</dt><dd>{{ shopCount() }}</dd></div>
          <div><dt>Remise minimum</dt><dd>-30&nbsp;%</dd></div>
        </dl>
      </div>

      <div class="hero__visual" aria-hidden="true">
        <div class="hero__blob"></div>
        <img class="hero__image" src="/images/landing/market-bag.webp" alt="" />
        <img class="float-deco hero__deco hero__deco--a" src="/images/deco/croissant.png" alt="" />
        <img class="float-deco hero__deco hero__deco--b" src="/images/deco/strawberry.png" alt="" />
        <img class="float-deco hero__deco hero__deco--c" src="/images/deco/lemon.png" alt="" />
        <img class="float-deco hero__deco hero__deco--d" src="/images/deco/cherries.png" alt="" />
        @if (featured(); as offer) {
          <a class="hero__float hero__float--offer" [routerLink]="['/offers', offer.id]" tabindex="-1">
            <span class="hero__float-badge">-{{ offer | discount }}%</span>
            <span>
              <strong>{{ offer.title }}</strong>
              <small>{{ offer.shopName }} · {{ offer.discountedPrice | number: '1.0-2' }} TND</small>
            </span>
          </a>
          <span class="hero__float hero__float--time">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>
            {{ offer.expiresAt | timeLeft }}
          </span>
        } @else {
          <span class="hero__float hero__float--time">
            <svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" /></svg>
            Produits sauvés chaque jour
          </span>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; padding-top: 1.25rem; }
    svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

    .hero {
      width: min(100% - 2.5rem, var(--container));
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr);
      align-items: center;
      gap: 3rem;
      margin: 0 auto;
      padding: clamp(2rem, 5vw, 3.75rem) clamp(1.25rem, 4vw, 3.5rem);
      animation: rise .7s cubic-bezier(.2,.9,.3,1.2) both;
    }

    .hero__copy { position: relative; z-index: 1; }

    .hero__logo {
      display: inline-block;
      margin: 0 0 1rem;
      color: var(--brand);
      font-family: "Aref Ruqaa", "Cairo", Tahoma, serif;
      font-size: clamp(3rem, 6vw, 4.5rem);
      font-weight: 700;
      line-height: 1;
      text-shadow: .05em .05em 0 var(--cream), .09em .09em 0 var(--cocoa);
      transform-origin: center bottom;
      animation: wiggle 4s ease-in-out infinite;
    }

    h1 {
      margin: 0;
      color: var(--ink);
      font-family: var(--font-display);
      font-size: clamp(2.4rem, 5.2vw, 4.1rem);
      font-weight: 900;
      letter-spacing: -.03em;
      line-height: 1.04;
    }

    .hero__hand {
      display: inline-block;
      color: var(--brand);
      font-family: var(--font-hand);
      font-size: 1.12em;
      font-weight: 400;
      letter-spacing: 0;
      transform: rotate(-2deg);
      animation: wiggle 5s ease-in-out infinite;
    }

    .hero__lead { max-width: 34rem; margin: 1.25rem 0 2rem; color: var(--ink-soft); font-size: 1.08rem; line-height: 1.65; }

    .hero__search {
      position: relative;
      max-width: 34rem;
      display: flex;
      align-items: center;
      gap: .5rem;
      padding: .4rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-full);
      background: var(--cream);
      box-shadow: var(--shadow-pop);
      transition: transform .25s cubic-bezier(.2,.9,.3,1.4), box-shadow .25s;
    }

    .hero__search:focus-within { transform: translate(-2px, -2px); box-shadow: 5px 6px 0 var(--cocoa); }
    .hero__search svg { width: 1.2rem; margin-left: .75rem; color: var(--ink-soft); }
    .hero__search input { flex: 1; min-width: 0; border: 0; background: transparent; box-shadow: none !important; }
    .hero__search .button { padding-inline: 1.4rem; }

    .hero__stats { display: flex; flex-wrap: wrap; gap: 2.25rem; margin: 2.25rem 0 0; }
    .hero__stats div { display: grid; gap: .15rem; }
    .hero__stats dt { order: 2; color: var(--ink-soft); font-size: .82rem; }
    .hero__stats dd { order: 1; margin: 0; color: var(--ink); font-family: var(--font-display); font-size: 1.8rem; font-style: italic; font-weight: 800; }

    .hero__visual { position: relative; z-index: 1; min-height: 28rem; display: grid; place-items: center; }

    .hero__blob {
      position: absolute;
      inset: 6% 4%;
      border: 1.5px solid var(--cocoa);
      border-radius: 42% 58% 55% 45% / 48% 42% 58% 52%;
      background: radial-gradient(circle at 30% 25%, var(--cream) 0, #fff3c4 40%, var(--butter-deep, #f7c948) 100%);
      animation: morph 14s ease-in-out infinite alternate;
    }

    .hero__image { position: relative; width: min(78%, 24rem); filter: drop-shadow(0 26px 22px rgb(74 40 16 / 30%)); animation: float 6s ease-in-out infinite; }

    .hero__deco { z-index: 1; }
    .hero__deco--a { top: -2%; left: 2%; width: 8rem; --tilt: -14deg; }
    .hero__deco--b { top: 2%; right: 18%; width: 5rem; --tilt: 12deg; animation-delay: -1.5s; }
    .hero__deco--c { bottom: 2%; right: -2%; width: 6.5rem; --tilt: -8deg; animation-delay: -2.7s; animation-duration: 6.5s; }
    .hero__deco--d { bottom: 30%; left: -4%; width: 4.5rem; --tilt: 10deg; animation-delay: -3.6s; animation-duration: 5.5s; }

    .hero__float {
      position: absolute;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: .6rem;
      padding: .65rem .85rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius);
      background: var(--cream);
      color: var(--ink);
      box-shadow: var(--shadow-pop);
      font-size: .85rem;
      font-weight: 600;
      text-decoration: none;
      animation: float 5s ease-in-out infinite;
      transition: transform .2s;
    }

    .hero__float--offer { bottom: 12%; left: -2%; max-width: 17rem; animation-delay: -2s; }
    .hero__float--offer:hover { animation-play-state: paused; transform: rotate(-2deg) scale(1.03); }
    .hero__float--offer span:last-child { display: grid; min-width: 0; }
    .hero__float--offer strong { overflow: hidden; color: var(--ink); font-family: var(--font-display); text-overflow: ellipsis; white-space: nowrap; }
    .hero__float--offer small { color: var(--ink-soft); font-family: var(--font-display); font-style: italic; font-weight: 500; }
    .hero__float-badge { padding: .45rem .55rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--butter); color: var(--ink); font-weight: 800; }
    .hero__float--time { top: 10%; right: 0; color: var(--brand); }
    .hero__float--time svg { width: 1.1rem; animation: spin 8s linear infinite; }

    @keyframes float { 50% { transform: translateY(-10px); } }
    @keyframes morph { to { border-radius: 58% 42% 45% 55% / 42% 58% 42% 58%; } }

    @media (max-width: 900px) {
      .hero { grid-template-columns: 1fr; gap: 1rem; }
      .hero__visual { min-height: 20rem; }
      .hero__image { width: min(60%, 18rem); }
      .hero__deco--a { width: 5.5rem; }
      .hero__deco--c { width: 4.5rem; }
    }

    @media (max-width: 520px) {
      .hero { width: calc(100% - 1.5rem); }
      .hero__search { flex-wrap: wrap; border-radius: var(--radius); }
      .hero__search .button { width: 100%; }
      .hero__stats { gap: 1.5rem; }
      .hero__float--offer { left: 0; }
      .hero__deco--b, .hero__deco--d { display: none; }
    }

    @media (prefers-reduced-motion: reduce) {
      .hero__hand, .hero__logo, .hero__float, .hero__image, .hero__blob, .hero__float--time svg { animation: none; }
    }
  `,
})
export class LandingHeroComponent {
  /** Données reçues du parent (communication @Input via input()). */
  readonly offerCount = input(0);
  readonly shopCount = input(0);
  readonly featured = input<Offer | null>(null);

  /** Recherche émise vers le parent (communication @Output via output()). */
  readonly searchSubmitted = output<string>();

  protected submit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const value = new FormData(form).get('heroSearch')?.toString().trim() ?? '';
    this.searchSubmitted.emit(value);
  }
}
