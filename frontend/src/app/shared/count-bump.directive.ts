import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import { prefersReducedMotion } from './motion';

/**
 * Petite impulsion (scale 1 → 1,12 → 1, 300 ms) quand une valeur change : compteur du panier, etc.
 * Usage : <span class="cart-count" [appCountBump]="cart.count()">({{ cart.count() }})</span>
 * La première valeur n'anime pas. Styles : classe .is-bumped dans styles.css.
 */
@Directive({ selector: '[appCountBump]' })
export class CountBumpDirective {
  readonly appCountBump = input<unknown>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private first = true;

  constructor() {
    effect(() => {
      this.appCountBump();
      if (this.first) {
        this.first = false;
        return;
      }
      if (prefersReducedMotion()) return;
      this.el.classList.remove('is-bumped');
      void this.el.offsetWidth; // relance l'animation si la valeur change deux fois de suite
      this.el.classList.add('is-bumped');
      this.el.addEventListener('animationend', () => this.el.classList.remove('is-bumped'), { once: true });
    });
  }
}
