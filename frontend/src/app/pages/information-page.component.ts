import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BannerDecoComponent, type DecoName } from '../shared/banner-deco.component';
import { INFO_PAGES, type InfoPage, type InfoPageKey } from '../core/info-pages';
import { PHOTO_CREDITS } from '../core/photo-credits';

/** Affiche une page « À propos » ou légale décrite dans `core/info-pages.ts`. */
/** Détourages qui flottent dans la bannière de chaque page. */
const INFO_DECO: Record<InfoPageKey, readonly DecoName[]> = {
  'notre-histoire': ['bread', 'orange', 'croissant', 'cherries'],
  'comment-ca-marche': ['croissant', 'strawberry', 'lemon', 'cookie'],
  'impact-anti-gaspillage': ['carrot', 'apple', 'pepper', 'lemon'],
  conditions: ['baguette', 'cherries'],
  confidentialite: ['cookie', 'lemon'],
  'mentions-legales': ['cupcake', 'apple'],
};

@Component({
  selector: 'app-information-page',
  imports: [RouterLink, BannerDecoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="info-page" [class.info-page--legal]="page.legal">
      <header class="info-banner butter-band">
        <app-banner-deco [items]="deco" />
        <div class="info-banner__body">
          <p class="info-banner__eyebrow">{{ page.eyebrow }}</p>
          <h1 class="hand-title">{{ page.title }}</h1>
          <p class="info-banner__text">{{ page.intro }}</p>
          @if (page.updated) { <p class="info-banner__updated">Dernière mise à jour : {{ page.updated }}</p> }
        </div>
        <p class="info-banner__ar" lang="ar" dir="rtl" aria-hidden="true">{{ page.arabic }}</p>
      </header>

      @if (page.legal && page.sections.length > 2) {
        <nav class="info-toc" aria-label="Sommaire">
          <h2>Sommaire</h2>
          <ol>
            @for (section of page.sections; track section.id) {
              <li><a [routerLink]="path" [fragment]="section.id">{{ section.heading }}</a></li>
            }
          </ol>
        </nav>
      }

      @for (section of page.sections; track section.id) {
        <section class="info-section" [id]="section.id" [attr.aria-labelledby]="section.id + '-title'">
          <h2 [id]="section.id + '-title'">{{ section.heading }}</h2>

          @for (paragraph of section.paragraphs ?? []; track $index) { <p>{{ paragraph }}</p> }

          @if (section.steps?.length) {
            <ol class="info-steps">
              @for (step of section.steps; track step.title; let index = $index) {
                <li class="info-step">
                  <span class="info-step__number" aria-hidden="true">{{ index + 1 }}</span>
                  <div><h3>{{ step.title }}</h3><p>{{ step.text }}</p></div>
                </li>
              }
            </ol>
          }

          @if (section.list?.length) {
            <ul class="info-list">
              @for (item of section.list; track $index) { <li>{{ item }}</li> }
            </ul>
          }

          @if (section.facts?.length) {
            <dl class="info-facts">
              @for (fact of section.facts; track fact.label) {
                <div>
                  <dt>{{ fact.label }}</dt>
                  @if (fact.value) { <dd>{{ fact.value }}</dd> } @else { <dd class="info-pending">À confirmer</dd> }
                </div>
              }
            </dl>
          }

          @if (section.photoCredits) {
            <ul class="info-credits">
              @for (credit of photoCredits; track credit.file) {
                <li>
                  <span>{{ creditName(credit.file) }}</span>
                  <a [href]="credit.source" target="_blank" rel="noopener noreferrer">{{ credit.author }}</a>
                  <small>{{ credit.license }}</small>
                </li>
              }
            </ul>
          }

          @if (section.link; as link) { <a class="info-section__link" [routerLink]="link.route">{{ link.label }} →</a> }
        </section>
      }

      @if (page.cta; as cta) {
        <section class="info-cta" aria-labelledby="info-cta-title">
          <div>
            <h2 id="info-cta-title">{{ cta.title }}</h2>
            <p>{{ cta.text }}</p>
          </div>
          <a [routerLink]="cta.route">{{ cta.label }}</a>
        </section>
      }

      <a class="info-page__back" routerLink="/">← Retour à l’accueil</a>
    </article>
  `,
  styles: `
    :host { display: block; }
    .info-page { width: min(calc(100% - 2.5rem), 860px); margin: 1.5rem auto 3rem; }
    .info-banner { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: clamp(2rem, 5vw, 3.25rem) clamp(2rem, 6vw, 5rem); color: var(--ink); text-align: center; animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both; }
    .info-banner__body { position: relative; z-index: 1; flex: 1; }
    .info-banner__eyebrow { display: inline-block; margin: 0 0 .6rem; padding: .3rem .85rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--cream); font-size: .74rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
    .info-banner h1 { margin: 0; font-size: clamp(2.3rem, 5.4vw, 3.6rem); line-height: 1.05; }
    .info-banner__text { max-width: 34rem; margin: .8rem auto 0; color: var(--ink-soft); font-size: 1.02rem; line-height: 1.55; }
    .info-banner__updated { margin: .9rem 0 0; color: var(--ink-soft); font-family: var(--font-display); font-size: .88rem; font-style: italic; }
    .info-banner__ar { position: relative; z-index: 1; margin: 0; color: var(--brand); font-family: "Aref Ruqaa", "Cairo", Tahoma, serif; font-size: clamp(2rem, 5vw, 3.4rem); font-weight: 700; line-height: 1; text-shadow: .05em .05em 0 var(--cream); white-space: nowrap; animation: wiggle 4s ease-in-out infinite; }

    .info-toc { margin-block-start: 1.5rem; padding: 1.1rem 1.4rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface-2); }
    .info-toc h2 { margin: 0 0 .5rem; font-size: .78rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-soft); }
    .info-toc ol { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: .3rem 1.5rem; margin: 0; padding: 0; list-style: none; }
    .info-toc a { color: var(--brand-dark); font-size: .92rem; font-weight: 600; text-decoration: none; }
    .info-toc a:hover { text-decoration: underline; }

    .info-section { margin-block-start: 2rem; scroll-margin-top: 6rem; color: var(--ink-soft); line-height: 1.7; }
    .info-section h2 { margin: 0 0 .7rem; color: var(--ink); font-size: clamp(1.25rem, 2.4vw, 1.55rem); line-height: 1.25; }
    .info-page--legal .info-section { padding-block-start: 1.5rem; border-block-start: 1px solid var(--line); }
    .info-page--legal .info-section h2 { font-size: 1.2rem; }
    .info-section p { margin: 0 0 .8rem; }

    .info-list { display: grid; gap: .55rem; margin: 0 0 .8rem; padding: 0; list-style: none; }
    .info-list li { position: relative; padding-inline-start: 1.6rem; }
    .info-list li::before { content: ""; position: absolute; inset-inline-start: .35rem; top: .62em; width: .5rem; height: .5rem; border-radius: 50%; background: var(--brand); }

    .info-steps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin: 0 0 1rem; padding: 0; list-style: none; }
    .info-step { display: flex; gap: 1rem; padding: 1.25rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface); transition: transform .25s cubic-bezier(.2,.9,.3,1.4), box-shadow .25s; }
    .info-step:hover { transform: translate(-2px, -3px) rotate(-.4deg); box-shadow: var(--shadow-pop); }
    .info-step__number { width: 2.4rem; height: 2.4rem; flex: 0 0 auto; display: grid; place-items: center; border: 1.5px solid var(--cocoa); border-radius: 50%; background: var(--butter); color: var(--ink); font-family: var(--font-display); font-weight: 800; }
    .info-step h3 { margin: .1rem 0 .3rem; color: var(--ink); font-size: 1rem; }
    .info-step p { margin: 0; color: var(--muted); font-size: .9rem; line-height: 1.55; }

    .info-facts { display: grid; gap: 0; margin: 0 0 .8rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); overflow: hidden; }
    .info-facts div { display: grid; grid-template-columns: minmax(10rem, 1fr) 2fr; gap: 1rem; padding: .75rem 1.1rem; }
    .info-facts div + div { border-block-start: 1px solid var(--line); }
    .info-facts dt { color: var(--muted); font-size: .9rem; font-weight: 600; }
    .info-facts dd { margin: 0; color: var(--ink); overflow-wrap: anywhere; }
    .info-facts .info-pending { color: var(--muted); font-style: italic; }

    .info-credits { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: .4rem 1.5rem; margin: 0 0 .8rem; padding: 0; list-style: none; font-size: .88rem; }
    .info-credits li { display: flex; flex-wrap: wrap; gap: .1rem .5rem; align-items: baseline; }
    .info-credits span { color: var(--ink); font-weight: 600; }
    .info-credits a { color: var(--brand-dark); overflow-wrap: anywhere; }
    .info-credits small { color: var(--muted); }
    .info-section__link { color: var(--brand-dark); font-weight: 700; }

    .info-cta { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-block-start: 2.5rem; padding: 1.4rem 1.6rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--butter); color: var(--ink); box-shadow: var(--shadow-pop); }
    .info-cta h2 { margin: 0 0 .25rem; font-size: 1.2rem; }
    .info-cta p { margin: 0; color: var(--ink-soft); }
    .info-cta a { min-height: 2.9rem; display: inline-flex; align-items: center; flex: 0 0 auto; padding-inline: 1.4rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--brand); color: var(--cream); font-weight: 750; text-decoration: none; transition: transform .2s cubic-bezier(.2,.9,.3,1.4), box-shadow .2s; }
    .info-cta a:hover { transform: translate(-2px, -2px); box-shadow: 3px 4px 0 var(--cocoa); }

    .info-page__back { display: inline-block; margin-block-start: 2rem; color: var(--brand-dark); font-weight: 600; }

    @media (max-width: 680px) { .info-steps { grid-template-columns: 1fr; } .info-facts div { grid-template-columns: 1fr; gap: .15rem; } }
    @media (max-width: 560px) { .info-page { width: calc(100% - 1.5rem); } .info-banner { flex-direction: column; padding-inline: 1.25rem; } .info-cta { flex-direction: column; align-items: flex-start; } .info-cta a { width: 100%; justify-content: center; } }
  `,
})
export class InformationPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly key = this.route.snapshot.data['page'] as InfoPageKey;
  protected readonly page: InfoPage = INFO_PAGES[this.key];
  protected readonly path = `/${this.key}`;
  protected readonly deco: readonly DecoName[] = INFO_DECO[this.key];
  protected readonly photoCredits = PHOTO_CREDITS;

  protected creditName(file: string) {
    const name = file.split('/').pop()?.replace('.jpg', '') ?? file;
    return name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ');
  }

  constructor() {
    // Ouverte depuis le pied de page, la page doit commencer en haut (sauf lien vers une section).
    if (!this.route.snapshot.fragment) inject(ViewportScroller).scrollToPosition([0, 0]);
  }
}
