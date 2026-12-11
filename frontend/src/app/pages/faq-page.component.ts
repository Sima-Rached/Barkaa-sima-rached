import { BannerDecoComponent } from '../shared/banner-deco.component';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../core/faq-data';

@Component({
  selector: 'app-faq-page',
  imports: [BannerDecoComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="faq-page">
      <header class="faq-banner butter-band">
        <app-banner-deco [items]="['lemon', 'cookie', 'strawberry', 'croissant']" />
        <div class="faq-banner__body">
          <p class="faq-banner__eyebrow">FAQ</p>
          <h1 class="hand-title">Vos questions, nos réponses.</h1>
          <p class="faq-banner__text">Commander, retirer, annuler, devenir partenaire : l’essentiel en un coup d’œil.</p>
        </div>
        <p class="faq-banner__ar" lang="ar" dir="rtl" aria-hidden="true">أسئلة شائعة</p>
      </header>

      <div class="faq-tools">
        <div class="faq-search">
          <label class="sr-only" for="faq-search">Rechercher dans la FAQ</label>
          <input id="faq-search" type="search" autocomplete="off" placeholder="Rechercher une question…"
            [value]="query()" (input)="query.set($any($event.target).value)" />
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg>
        </div>
        <div class="faq-tabs" role="group" aria-label="Catégories">
          <button type="button" [class.is-active]="category() === ''" [attr.aria-pressed]="category() === ''" (click)="category.set('')">Tout</button>
          @for (c of categories; track c.id) {
            <button type="button" [class.is-active]="category() === c.id" [attr.aria-pressed]="category() === c.id" (click)="category.set(c.id)">{{ c.label }}</button>
          }
        </div>
      </div>

      <p class="faq-count" role="status" aria-live="polite">{{ items().length }} question{{ items().length > 1 ? 's' : '' }}</p>

      @if (items().length) {
        <ul class="faq-list">
          @for (item of items(); track item.id) {
            <li class="faq-item" [class.is-open]="isOpen(item.id)">
              <h2>
                <button type="button" [attr.aria-expanded]="isOpen(item.id)" [attr.aria-controls]="'faq-' + item.id" (click)="toggle(item.id)">
                  <span>{{ item.question }}</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>
                </button>
              </h2>
              @if (isOpen(item.id)) {
                <div class="faq-answer" [id]="'faq-' + item.id" role="region" [attr.aria-label]="item.question">
                  <p>{{ item.answer }}</p>
                  @if (item.link; as link) { <a [routerLink]="link.route">{{ link.label }} →</a> }
                </div>
              }
            </li>
          }
        </ul>
      } @else {
        <div class="faq-empty">
          <h2>Aucune question ne correspond</h2>
          <p>Essayez d’autres mots, ou posez-nous directement votre question.</p>
          <button type="button" (click)="reset()">Réinitialiser la recherche</button>
        </div>
      }

      <section class="faq-cta" aria-labelledby="faq-cta-title">
        <div>
          <h2 id="faq-cta-title">Vous n’avez pas trouvé votre réponse ?</h2>
          <p>Écrivez-nous, l’équipe Barkaa lit chaque message.</p>
        </div>
        <a routerLink="/contact">Nous contacter</a>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; }
    .faq-page { width: min(calc(100% - 2.5rem), 860px); margin: 1.5rem auto 3rem; }
    .faq-banner { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: clamp(2rem, 5vw, 3.25rem) clamp(2rem, 6vw, 5rem); color: var(--ink); text-align: center; animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both; }
    .faq-banner__body { position: relative; z-index: 1; flex: 1; }
    .faq-banner__eyebrow { display: inline-block; margin: 0 0 .6rem; padding: .3rem .85rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--cream); font-size: .74rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
    .faq-banner h1 { margin: 0; font-size: clamp(2.3rem, 5.4vw, 3.6rem); line-height: 1.05; }
    .faq-banner__text { max-width: 34rem; margin: .8rem auto 0; color: var(--ink-soft); font-size: 1.02rem; line-height: 1.55; }
    .faq-banner__ar { position: relative; z-index: 1; margin: 0 !important; color: var(--brand); font-family: "Aref Ruqaa", "Cairo", Tahoma, serif; font-size: clamp(2rem, 5vw, 3.4rem); font-weight: 700; line-height: 1; text-shadow: .05em .05em 0 var(--cream); white-space: nowrap; animation: wiggle 4s ease-in-out infinite; }
    .faq-tools { display: grid; gap: .9rem; margin-block: 1.5rem .5rem; }
    .faq-search { position: relative; }
    .faq-search input { width: 100%; min-height: 3rem; padding: .6rem 2.8rem .6rem 1.2rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--surface); color: var(--ink); font: inherit; }
    .faq-search input:focus-visible { outline: none; box-shadow: var(--shadow-pop); }
    .faq-search svg { position: absolute; inset-block: 0; inset-inline-end: 1rem; width: 1.2rem; height: 100%; fill: none; stroke: var(--muted); stroke-width: 2.2; stroke-linecap: round; pointer-events: none; }
    .faq-tabs { display: flex; flex-wrap: wrap; gap: .5rem; }
    .faq-tabs button { min-height: 2.5rem; padding: .3rem 1rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--cream); color: var(--ink); font: inherit; font-size: .88rem; font-weight: 700; cursor: pointer; transition: transform .2s cubic-bezier(.2,.9,.3,1.4), box-shadow .2s, background .2s; }
    .faq-tabs button:hover { transform: translate(-1px, -2px); box-shadow: 2px 3px 0 var(--cocoa); }
    .faq-tabs button.is-active { background: var(--butter); }
    .faq-count { margin: .5rem 0 .75rem; color: var(--muted); font-size: .82rem; }
    .faq-list { display: grid; gap: .7rem; margin: 0; padding: 0; list-style: none; }
    .faq-item { border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface); transition: transform .25s cubic-bezier(.2,.9,.3,1.4), box-shadow .25s ease, background .2s; }
    .faq-item.is-open { background: var(--cream); box-shadow: var(--shadow-pop); transform: translate(-2px, -2px); }
    .faq-item h2 { margin: 0; font-size: 1rem; }
    .faq-item h2 button { width: 100%; min-height: 3.4rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .7rem 1.1rem; border: 0; border-radius: var(--radius); background: transparent; color: var(--ink); font: inherit; font-weight: 700; text-align: start; cursor: pointer; }
    .faq-item h2 svg { width: 1.3rem; flex: 0 0 auto; fill: none; stroke: var(--brand); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; transition: transform .35s cubic-bezier(.2,.9,.3,1.5); }
    .faq-item.is-open h2 svg { transform: rotate(180deg); }
    .faq-answer { padding: 0 1.1rem 1.1rem; color: var(--ink-soft); line-height: 1.65; }
    .faq-answer p { margin: 0 0 .6rem; }
    .faq-answer a { color: var(--green-dark); font-weight: 700; }
    .faq-empty { padding: 2rem 1.25rem; border: 1px dashed var(--line-strong); border-radius: var(--radius); text-align: center; }
    .faq-empty h2 { margin: 0 0 .3rem; font-size: 1.15rem; }
    .faq-empty p { margin: 0 0 1rem; color: var(--muted); }
    .faq-empty button, .faq-cta a { min-height: 2.9rem; display: inline-flex; align-items: center; padding-inline: 1.4rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--brand); color: var(--cream); font: inherit; font-weight: 750; text-decoration: none; cursor: pointer; transition: transform .2s cubic-bezier(.2,.9,.3,1.4), box-shadow .2s; }
    .faq-empty button:hover, .faq-cta a:hover { transform: translate(-2px, -2px); box-shadow: 3px 4px 0 var(--cocoa); }
    .faq-cta { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-block-start: 2rem; padding: 1.4rem 1.6rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--butter); color: var(--ink); box-shadow: var(--shadow-pop); }
    .faq-cta h2 { margin: 0 0 .25rem; font-size: 1.2rem; }
    .faq-cta p { margin: 0; }
    @media (max-width: 560px) { .faq-page { width: calc(100% - 1.5rem); } .faq-banner { flex-direction: column; padding-inline: 1.25rem; } .faq-cta { flex-direction: column; align-items: flex-start; } .faq-cta a { width: 100%; justify-content: center; } }
  `,
})
export class FaqPageComponent {
  protected readonly categories = FAQ_CATEGORIES;
  protected readonly query = signal('');
  protected readonly category = signal('');
  private readonly openId = signal<string | null>(null);

  protected readonly items = computed(() => {
    const terms = normalize(this.query()).split(/\s+/).filter(Boolean);
    return FAQ_ITEMS.filter((item) => {
      if (this.category() && item.category !== this.category()) return false;
      const text = normalize(`${item.question} ${item.answer}`);
      return terms.every((term) => text.includes(term));
    });
  });

  protected isOpen(id: string) {
    return this.openId() === id;
  }

  protected toggle(id: string) {
    this.openId.update((current) => (current === id ? null : id));
  }

  protected reset() {
    this.query.set('');
    this.category.set('');
  }
}

/** Minuscules sans accents : « Allergènes » correspond à « allergenes ». */
function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr');
}
