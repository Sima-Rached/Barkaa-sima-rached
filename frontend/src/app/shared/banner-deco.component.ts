import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Détourages disponibles dans public/images/deco (crédits : core/photo-credits.ts). */
export type DecoName =
  | 'croissant' | 'strawberry' | 'lemon' | 'orange' | 'cherries' | 'apple'
  | 'carrot' | 'cookie' | 'cupcake' | 'pepper' | 'bread' | 'baguette';

/** Emplacements autour du bloc parent (qui doit être en position relative). */
const SLOTS = [
  { left: '-1.5%', top: '8%', size: 'clamp(4.5rem, 11vw, 8.5rem)', tilt: -12, delay: 0 },
  { right: '-1%', top: '4%', size: 'clamp(4rem, 10vw, 8rem)', tilt: 10, delay: -1.4 },
  { left: '7%', bottom: '-10%', size: 'clamp(3.5rem, 8vw, 6.5rem)', tilt: 8, delay: -2.6 },
  { right: '8%', bottom: '-12%', size: 'clamp(3.5rem, 8vw, 6.5rem)', tilt: -9, delay: -3.3 },
] as const;

/**
 * Images détourées qui flottent (animation « bob ») sur les bords d'une bannière.
 * Purement décoratives : masquées aux lecteurs d'écran et sans interaction.
 */
@Component({
  selector: 'app-banner-deco',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    @for (item of placed(); track item.name) {
      <img
        class="float-deco"
        [src]="'/images/deco/' + item.name + '.png'"
        alt=""
        loading="lazy"
        decoding="async"
        [style.left]="item.left"
        [style.right]="item.right"
        [style.top]="item.top"
        [style.bottom]="item.bottom"
        [style.width]="item.size"
        [style.--tilt]="item.tilt + 'deg'"
        [style.animation-delay]="item.delay + 's'"
      />
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
    }

    img {
      height: auto;
      max-width: none;
    }

    img:nth-child(n + 3) {
      animation-duration: 6.5s;
    }

    @media (max-width: 640px) {
      img:nth-child(n + 3) {
        display: none;
      }

      img {
        opacity: 0.85;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      img {
        animation: none;
      }
    }
  `,
})
export class BannerDecoComponent {
  readonly items = input<readonly DecoName[]>(['croissant', 'strawberry']);

  protected readonly placed = computed(() =>
    this.items()
      .slice(0, SLOTS.length)
      .map((name, index) => {
        const slot: Partial<Record<'left' | 'right' | 'top' | 'bottom', string>> & { size: string; tilt: number; delay: number } = SLOTS[index];
        return { name, ...slot };
      }),
  );
}
