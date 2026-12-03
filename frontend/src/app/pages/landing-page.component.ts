import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing-page',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="hero__copy">
        <p class="eyebrow"><span aria-hidden="true">✳</span> Le marché de proximité</p>
        <h1>De bons produits.<br /><em>De belles économies.</em></h1>
        <p class="hero__intro">
          Découvrez les invendus de qualité des commerçants près de chez vous et donnez-leur une
          seconde chance.
        </p>
        <form class="hero-search" (submit)="search($event)">
          <label class="sr-only" for="hero-city">Votre ville</label>
          <span aria-hidden="true">⌖</span>
          <input id="hero-city" name="city" placeholder="Votre ville, ex. Tunis" />
          <button class="button button--primary" type="submit">Explorer les offres</button>
        </form>
        <a class="text-link" routerLink="/marketplace">Voir toutes les offres <span aria-hidden="true">→</span></a>
      </div>
      <div class="hero-art" aria-label="Illustration de produits frais">
        <div class="hero-art__sun"></div>
        <div class="hero-art__note">Mieux manger,<br />moins gaspiller.</div>
        <div class="produce-card produce-card--one"><span aria-hidden="true">🍊</span><small>Frais du jour</small></div>
        <div class="produce-card produce-card--two"><span aria-hidden="true">🥖</span><small>Chez le boulanger</small></div>
        <div class="produce-card produce-card--three"><span aria-hidden="true">🥬</span><small>Récolte locale</small></div>
        <span class="hero-art__leaf hero-art__leaf--one" aria-hidden="true">✿</span>
        <span class="hero-art__leaf hero-art__leaf--two" aria-hidden="true">✳</span>
      </div>
    </section>

    <section class="benefits" aria-label="Les avantages Barkaa">
      <article>
        <span class="benefit-icon" aria-hidden="true">♡</span>
        <div><h2>Bon pour vous</h2><p>Des produits de qualité à prix doux.</p></div>
      </article>
      <article>
        <span class="benefit-icon" aria-hidden="true">↗</span>
        <div><h2>Bon pour la planète</h2><p>Chaque panier sauvé compte.</p></div>
      </article>
      <article>
        <span class="benefit-icon" aria-hidden="true">⌖</span>
        <div><h2>Bon tout près</h2><p>Soutenez les commerces de votre quartier.</p></div>
      </article>
    </section>

    <section class="callout">
      <div>
        <p class="eyebrow">Prêt à découvrir ?</p>
        <h2>Votre prochain coup de cœur est tout près.</h2>
      </div>
      <a class="button button--light" routerLink="/marketplace">Découvrir le marché <span aria-hidden="true">→</span></a>
    </section>
  `,
  styles: `
    :host { display: block; }
    .hero { width: min(100% - 3rem, 76rem); min-height: 34rem; display: grid; grid-template-columns: 1.08fr .92fr; align-items: center; gap: 2rem; margin: 0 auto; padding: 3.5rem 0 4rem; }
    .hero__copy { position: relative; z-index: 1; }
    h1 { margin: 0; font-size: clamp(3rem, 6vw, 5.2rem); line-height: .99; letter-spacing: -.075em; }
    h1 em { color: var(--green); font-style: normal; }
    .hero__intro { max-width: 34rem; margin: 1.45rem 0 1.7rem; color: var(--ink-soft); font-size: 1.08rem; line-height: 1.7; }
    .hero-search { display: flex; align-items: center; gap: .65rem; max-width: 36rem; padding: .45rem; border: 1px solid var(--line); border-radius: .9rem; background: white; box-shadow: 0 .6rem 2rem rgb(26 56 33 / 6%); }
    .hero-search > span { padding-left: .55rem; color: var(--green); font-size: 1.2rem; }
    .hero-search input { width: 100%; min-width: 0; border: 0; outline: 0; color: var(--ink); }
    .text-link { display: inline-flex; gap: .5rem; margin-top: 1.2rem; color: var(--green-dark); font-size: .93rem; font-weight: 700; text-decoration: none; }
    .hero-art { position: relative; min-height: 26rem; overflow: hidden; border-radius: 48% 48% 1.5rem 1.5rem; background: #e8efe2; }
    .hero-art__sun { position: absolute; width: 19rem; aspect-ratio: 1; top: 2rem; left: 50%; transform: translateX(-50%); border-radius: 50%; background: #f5d992; }
    .hero-art__note { position: absolute; z-index: 2; top: 3.3rem; left: 50%; transform: translateX(-50%) rotate(-5deg); color: #355a3b; font-family: Georgia, serif; font-size: 1.55rem; font-style: italic; line-height: 1.1; text-align: center; }
    .produce-card { position: absolute; z-index: 3; display: grid; width: 9.3rem; height: 10.2rem; place-items: center; align-content: center; gap: .7rem; border: 1px solid rgb(255 255 255 / 70%); border-radius: 1rem; background: #fffefa; box-shadow: 0 1rem 2.5rem rgb(36 57 37 / 13%); transform: rotate(-8deg); }
    .produce-card span { font-size: 3.8rem; }
    .produce-card small { color: var(--ink-soft); font-weight: 700; }
    .produce-card--one { top: 9rem; left: 9%; }
    .produce-card--two { top: 12.5rem; right: 7%; transform: rotate(7deg); }
    .produce-card--three { bottom: 1.1rem; left: 34%; transform: rotate(-2deg); }
    .hero-art__leaf { position: absolute; color: #5a8256; }
    .hero-art__leaf--one { top: 7rem; right: 18%; font-size: 2rem; }
    .hero-art__leaf--two { bottom: 6rem; left: 12%; font-size: 2.3rem; }
    .benefits { width: min(100% - 3rem, 76rem); display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin: 0 auto 4rem; padding: 1.7rem 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
    .benefits article { display: flex; align-items: center; gap: 1rem; }
    .benefit-icon { display: grid; width: 2.7rem; aspect-ratio: 1; flex: 0 0 auto; place-items: center; border-radius: .85rem; background: var(--green-pale); color: var(--green); font-size: 1.35rem; font-weight: 800; }
    .benefits h2 { margin: 0 0 .3rem; font-size: .98rem; }
    .benefits p { margin: 0; color: var(--muted); font-size: .85rem; }
    .callout { width: min(100% - 3rem, 76rem); display: flex; align-items: center; justify-content: space-between; gap: 2rem; margin: 0 auto 2rem; padding: 2.2rem 2.5rem; border-radius: 1.2rem; background: var(--green); color: white; }
    .callout .eyebrow { margin-bottom: .65rem; color: #d7e8d2; }
    .callout h2 { max-width: 35rem; margin: 0; font-size: clamp(1.5rem, 3vw, 2.4rem); letter-spacing: -.045em; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
    @media (max-width: 760px) { .hero { grid-template-columns: 1fr; gap: 2.5rem; padding-top: 3rem; } .hero-art { width: min(100%, 30rem); min-height: 25rem; justify-self: center; } .benefits { grid-template-columns: 1fr; gap: 1.2rem; } .callout { align-items: flex-start; flex-direction: column; padding: 1.6rem; } }
    @media (max-width: 480px) { .hero, .benefits, .callout { width: min(100% - 2rem, 76rem); } .hero-search { align-items: stretch; flex-wrap: wrap; } .hero-search input { width: calc(100% - 3rem); min-height: 2.5rem; } .hero-search .button { width: 100%; } .hero-art { min-height: 22rem; } .hero-art__sun { width: 16rem; } .produce-card { width: 7.6rem; height: 8.5rem; } .produce-card span { font-size: 3rem; } .produce-card--one { left: 5%; } .produce-card--two { right: 4%; } }
  `,
})
export class LandingPageComponent {
  private readonly router = inject(Router);

  search(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const city = new FormData(form).get('city')?.toString().trim() ?? '';
    void this.router.navigate(['/marketplace'], {
      queryParams: city ? { city } : {},
    });
  }
}
