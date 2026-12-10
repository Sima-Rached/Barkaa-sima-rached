import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing-hero',
  imports: [RouterLink],
  template: `
    <section class="landing-hero" aria-label="Barkaa, marché de proximité">
      <span class="landing-hero__blob landing-hero__blob--sun" aria-hidden="true"></span>
      <span class="landing-hero__blob landing-hero__blob--leaf" aria-hidden="true"></span>
      <!-- Visuel provisoire : remplacer /images/landing/market-bag.webp par ton illustration. -->
      <img
        class="landing-hero__bag"
        src="/images/landing/market-bag.webp"
        alt="Sac filet rempli de produits frais et de courses"
      />
      <div class="landing-hero__content">
        <div class="landing-hero__arabic" lang="ar" dir="rtl">
          <!-- Logo provisoire en texte : remplacer par <img> quand le vrai logo est prêt. -->
          <p class="landing-hero__logo">بركاء</p>
          <div class="landing-hero__slogan">
            <span>اربح فلوسك</span>
            <svg viewBox="0 0 72 48" role="img" aria-label="Illustration de billets">
              <g fill="#fffdf8" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
                <path d="M6 14 56 6l7 30-50 8z" />
                <path d="M9 11 59 3l7 30" fill="none" />
              </g>
              <g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                <circle cx="35" cy="25" r="6" />
                <path d="M17 19c4 1 7 4 8 8m28-17c-3 3-5 7-4 11" />
              </g>
            </svg>
          </div>
        </div>
        <h1 class="landing-hero__title">Les invendus frais de votre quartier, à prix réduit.</h1>
        <p class="landing-hero__lead">
          Barkaa relie les commerçants du Grand Tunis et les habitants : de bons produits, des prix
          doux et moins de gaspillage.
        </p>
        <div class="landing-hero__actions">
          <a class="hero-cta hero-cta--primary" routerLink="/marketplace">Découvrir les offres</a>
          <a class="hero-cta hero-cta--ghost" routerLink="/" fragment="categories">Parcourir les catégories</a>
        </div>
      </div>
    </section>
  `,
})
export class LandingHeroComponent {}
