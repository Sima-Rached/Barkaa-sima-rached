import { isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, Injectable, NgZone, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { prefersReducedMotion } from './motion';

/** Écart entre deux éléments qui apparaissent dans la même frame, et plafond pour éviter les longues cascades. */
const STAGGER_MS = 60;
const STAGGER_MAX_STEPS = 5;

/**
 * Un seul IntersectionObserver pour toute l'application.
 * Les éléments qui entrent dans le viewport ensemble sont échelonnés (60 ms, plafonné à 300 ms) ;
 * chaque élément n'est animé qu'une fois.
 */
@Injectable({ providedIn: 'root' })
export class RevealObserver {
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;

  observe(el: HTMLElement) {
    const observer = this.ensureObserver();
    if (!observer) return; // pas d'IntersectionObserver : le contenu reste visible
    el.classList.add('reveal-init');
    observer.observe(el);
  }

  unobserve(el: HTMLElement) {
    this.observer?.unobserve(el);
  }

  private ensureObserver() {
    if (this.observer) return this.observer;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    // Hors zone Angular : aucune détection de changements déclenchée par le scroll.
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver((entries) => this.flush(entries), {
        rootMargin: '0px 0px -6% 0px',
        threshold: 0.08,
      });
    });
    return this.observer;
  }

  private flush(entries: IntersectionObserverEntry[]) {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => {
        const dy = a.boundingClientRect.top - b.boundingClientRect.top;
        return Math.abs(dy) > 4 ? dy : a.boundingClientRect.left - b.boundingClientRect.left;
      });

    visible.forEach((entry, index) => {
      const el = entry.target as HTMLElement;
      this.observer?.unobserve(el);
      el.style.setProperty('--reveal-delay', `${Math.min(index, STAGGER_MAX_STEPS) * STAGGER_MS}ms`);
      el.classList.remove('reveal-init');
      el.classList.add('reveal-in');
      const done = (event: AnimationEvent) => {
        if (event.target !== el) return; // ignore les animations des enfants
        el.classList.remove('reveal-in');
        el.style.removeProperty('--reveal-delay');
        el.removeEventListener('animationend', done);
      };
      el.addEventListener('animationend', done);
    });
  }
}

/**
 * Apparition douce (opacité + léger déplacement vertical) quand l'élément entre dans le viewport.
 * Sans effet côté serveur, sans IntersectionObserver, ou si l'utilisateur préfère réduire les animations :
 * l'élément reste alors simplement visible.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly reveal = inject(RevealObserver);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  ngOnInit() {
    if (this.browser && !prefersReducedMotion()) {
      this.reveal.observe(this.el);
    }
  }

  ngOnDestroy() {
    this.reveal.unobserve(this.el);
  }
}
