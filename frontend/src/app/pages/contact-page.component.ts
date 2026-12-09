import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContactFormComponent } from '../shared/contact-form.component';

/**
 * Coordonnées affichées sur la page. `null` = « À confirmer » :
 * remplace par les vraies valeurs ici, la page se met à jour toute seule.
 */
const CONTACT_INFO = {
  email: null as string | null,
  phone: null as string | null,
  area: 'Grand Tunis',
  hours: null as string | null,
  socials: [] as { label: string; url: string }[], // ex. { label: 'Instagram', url: 'https://…' }
};

@Component({
  selector: 'app-contact-page',
  imports: [RouterLink, ContactFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="contact-page">
      <header class="contact-banner">
        <div>
          <p class="contact-banner__eyebrow">Contact</p>
          <h1>Une question ? Écrivez-nous.</h1>
          <p class="contact-banner__text">
            Offre, commande, partenariat ou simple suggestion : l’équipe Barkaa lit chaque message.
          </p>
        </div>
        <p class="contact-banner__ar" lang="ar" dir="rtl" aria-hidden="true">تواصل معنا</p>
      </header>

      <div class="contact-layout">
        <aside class="contact-info" aria-label="Coordonnées">
          <article class="info-card">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path></svg>
            <div><h2>E-mail</h2>
              @if (info.email) { <a [href]="'mailto:' + info.email">{{ info.email }}</a> } @else { <p class="info-pending">À confirmer</p> }
            </div>
          </article>
          <article class="info-card">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"></path></svg>
            <div><h2>Téléphone</h2>
              @if (info.phone) { <a [href]="'tel:' + info.phone">{{ info.phone }}</a> } @else { <p class="info-pending">À confirmer</p> }
            </div>
          </article>
          <article class="info-card">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"></path><circle cx="12" cy="9.5" r="2.5"></circle></svg>
            <div><h2>Zone</h2><p>{{ info.area }}</p></div>
          </article>
          <article class="info-card">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>
            <div><h2>Horaires</h2>
              @if (info.hours) { <p>{{ info.hours }}</p> } @else { <p class="info-pending">À confirmer</p> }
            </div>
          </article>
          @if (info.socials.length) {
            <nav class="info-socials" aria-label="Réseaux sociaux">
              @for (social of info.socials; track social.label) {
                <a [href]="social.url" target="_blank" rel="noopener noreferrer">{{ social.label }}</a>
              }
            </nav>
          }
        </aside>

        <app-contact-form />
      </div>

      <section class="contact-shortcuts" aria-label="Autres pistes">
        <a routerLink="/faq"><strong>Consulter la FAQ</strong><span>Les réponses aux questions fréquentes</span></a>
        <a routerLink="/register"><strong>Vous êtes commerçant ?</strong><span>Devenir vendeur partenaire</span></a>
        <a routerLink="/comment-ca-marche"><strong>Comment ça marche</strong><span>Du panier au retrait de la commande</span></a>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; }
    .contact-page { width: min(calc(100% - 2.5rem), 1100px); margin: 1.5rem auto 3rem; }
    .contact-banner { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: clamp(1.5rem, 4vw, 2.75rem); border-radius: 1.1rem; background: linear-gradient(135deg, var(--barkaa-orange) 0%, var(--hero-olive) 60%, var(--hero-green) 100%); color: #fffdf8; }
    .contact-banner__eyebrow { margin: 0 0 .4rem; font-size: .78rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
    .contact-banner h1 { margin: 0; font-size: clamp(1.7rem, 3.6vw, 2.8rem); line-height: 1.1; }
    .contact-banner__text { max-width: 32rem; margin: .7rem 0 0; line-height: 1.5; }
    .contact-banner__ar { margin: 0; color: var(--logo-green); font-family: "Aref Ruqaa", "Cairo", Tahoma, serif; font-size: clamp(2.4rem, 6vw, 4.5rem); font-weight: 700; line-height: 1; text-shadow: .05em .05em 0 rgb(255 255 255 / 90%); white-space: nowrap; }
    .contact-layout { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.4fr); gap: 1.5rem; margin-block: 1.5rem; align-items: start; }
    .contact-info { display: grid; gap: .8rem; }
    .info-card { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.1rem; border: 1px solid var(--line); border-radius: .9rem; background: #f7f4ec; }
    .info-card svg { width: 2.6rem; height: 2.6rem; flex: 0 0 auto; padding: .6rem; border-radius: 50%; background: var(--green-pale); fill: none; stroke: var(--green); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .info-card h2 { margin: 0 0 .15rem; font-size: .78rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-soft); }
    .info-card p, .info-card a { margin: 0; color: var(--ink); font-size: 1rem; overflow-wrap: anywhere; }
    .info-pending { color: var(--muted) !important; font-style: italic; }
    .info-socials { display: flex; flex-wrap: wrap; gap: .5rem; }
    .info-socials a { padding: .45rem .9rem; border-radius: 999px; background: var(--green-pale); color: var(--green-dark); font-weight: 700; text-decoration: none; }
    .contact-shortcuts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
    .contact-shortcuts a { display: grid; gap: .25rem; padding: 1.1rem 1.25rem; border: 1.5px solid #78a580; border-radius: 1rem; color: var(--ink); text-decoration: none; transition: box-shadow .15s ease, transform .15s ease; }
    .contact-shortcuts a:hover { box-shadow: 0 .5rem 1.2rem rgb(32 90 54 / 14%); transform: translateY(-2px); }
    .contact-shortcuts span { color: var(--muted); font-size: .85rem; }
    @media (max-width: 860px) { .contact-layout { grid-template-columns: 1fr; } .contact-shortcuts { grid-template-columns: 1fr; } }
    @media (max-width: 560px) { .contact-page { width: calc(100% - 1.5rem); } .contact-banner { flex-direction: column; align-items: flex-start; } }
  `,
})
export class ContactPageComponent {
  protected readonly info = CONTACT_INFO;
}
