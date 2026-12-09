import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../core/faq-data';

@Component({
  selector: 'app-faq-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="faq-page">
      <header class="faq-banner">
        <div>
          <p class="faq-banner__eyebrow">FAQ</p>
          <h1>Vos questions, nos réponses.</h1>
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
    .faq-banner { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: clamp(1.5rem, 4vw, 2.75rem); border-radius: 1.1rem; background: linear-gradient(135deg, var(--barkaa-orange) 0%, var(--hero-olive) 60%, var(--hero-green) 100%); color: #fffdf8; }
    .faq-banner__eyebrow { margin: 0 0 .4rem; font-size: .78rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
    .faq-banner h1 { margin: 0; font-size: clamp(1.7rem, 3.6vw, 2.8rem); line-height: 1.1; }
    .faq-banner__text { max-width: 30rem; margin: .7rem 0 0; line-height: 1.5; }
    .faq-banner__ar { margin: 0; color: var(--logo-green); font-family: "Aref Ruqaa", "Cairo", Tahoma, serif; font-size: clamp(2.2rem, 5.5vw, 4rem); font-weight: 700; line-height: 1; text-shadow: .05em .05em 0 rgb(255 255 255 / 90%); white-space: nowrap; }
    .faq-tools { display: grid; gap: .9rem; margin-block: 1.5rem .5rem; }
    .faq-search { position: relative; }
    .faq-search input { width: 100%; min-height: 3rem; padding: .6rem 2.8rem .6rem 1rem; border: 1px solid #cfd3c8; border-radius: .8rem; background: white; color: var(--ink); font: inherit; }
    .faq-search input:focus-visible { outline: 2px solid var(--hero-green); outline-offset: 1px; }
    .faq-search svg { position: absolute; inset-block: 0; inset-inline-end: 1rem; width: 1.2rem; height: 100%; fill: none; stroke: #6b7a6e; stroke-width: 2.2; stroke-linecap: round; pointer-events: none; }
    .faq-tabs { display: flex; flex-wrap: wrap; gap: .5rem; }
    .faq-tabs button { min-height: 2.5rem; padding: .3rem 1rem; border: 1px solid #c9d6c9; border-radius: 999px; background: var(--green-pale); color: var(--green-dark); font: inherit; font-size: .88rem; font-weight: 600; cursor: pointer; }
    .faq-tabs button:hover { border-color: var(--hero-green); }
    .faq-tabs button.is-active { border-color: var(--hero-green); background: var(--hero-green); color: white; }
    .faq-count { margin: .5rem 0 .75rem; color: var(--muted); font-size: .82rem; }
    .faq-list { display: grid; gap: .7rem; margin: 0; padding: 0; list-style: none; }
    .faq-item { border: 1.5px solid #cfdccf; border-radius: .9rem; background: var(--paper); transition: border-color .15s ease, box-shadow .15s ease; }
    .faq-item.is-open { border-color: #78a580; box-shadow: 0 .4rem 1rem rgb(32 90 54 / 10%); }
    .faq-item h2 { margin: 0; font-size: 1rem; }
    .faq-item h2 button { width: 100%; min-height: 3.4rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .7rem 1.1rem; border: 0; border-radius: .9rem; background: transparent; color: var(--ink); font: inherit; font-weight: 700; text-align: start; cursor: pointer; }
    .faq-item h2 svg { width: 1.3rem; flex: 0 0 auto; fill: none; stroke: var(--green); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; transition: transform .2s ease; }
    .faq-item.is-open h2 svg { transform: rotate(180deg); }
    .faq-answer { padding: 0 1.1rem 1.1rem; color: var(--ink-soft); line-height: 1.65; }
    .faq-answer p { margin: 0 0 .6rem; }
    .faq-answer a { color: var(--green-dark); font-weight: 700; }
    .faq-empty { padding: 2rem 1.25rem; border: 1px dashed #92ad92; border-radius: .9rem; text-align: center; }
    .faq-empty h2 { margin: 0 0 .3rem; font-size: 1.15rem; }
    .faq-empty p { margin: 0 0 1rem; color: var(--muted); }
    .faq-empty button, .faq-cta a { min-height: 2.9rem; display: inline-flex; align-items: center; padding-inline: 1.3rem; border: 0; border-radius: .7rem; background: var(--hero-green); color: white; font: inherit; font-weight: 750; text-decoration: none; cursor: pointer; }
    .faq-empty button:hover, .faq-cta a:hover { background: var(--green-dark); }
    .faq-cta { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-block-start: 2rem; padding: 1.4rem 1.6rem; border-radius: 1rem; background: var(--card-peach); color: #342019; }
    .faq-cta h2 { margin: 0 0 .25rem; font-size: 1.2rem; }
    .faq-cta p { margin: 0; }
    @media (max-width: 560px) { .faq-page { width: calc(100% - 1.5rem); } .faq-banner, .faq-cta { flex-direction: column; align-items: flex-start; } .faq-cta a { width: 100%; justify-content: center; } }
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
