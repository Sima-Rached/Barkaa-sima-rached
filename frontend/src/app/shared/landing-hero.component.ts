import { Component } from '@angular/core';

@Component({
  selector: 'app-landing-hero',
  template: `
    <section class="landing-hero" aria-label="Barkaa, marché de proximité">
      <img
        class="landing-hero__bag"
        src="/images/landing/market-bag.webp"
        alt="Sac filet rempli de produits frais et de courses"
      />
      <div class="landing-hero__arabic" lang="ar" dir="rtl">
        <p class="landing-hero__logo">بركاء</p>
        <div class="landing-hero__slogan">
          <span>اربح فلوسك</span>
          <svg viewBox="0 0 64 42" role="img" aria-label="Illustration de billet">
            <path d="M5 10 54 3 60 31 11 39z" fill="none" stroke="currentColor" stroke-width="2" />
            <path d="M13 14c5 1 8 4 9 9m26-15c-4 3-6 7-5 11m-20 1c5-5 10-7 16-8m-7 10c4-1 8 0 11 2" fill="none" stroke="currentColor" stroke-width="1.5" />
            <circle cx="33" cy="21" r="5" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </div>
      </div>
    </section>
  `,
})
export class LandingHeroComponent {}
