import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-information-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="information-page">
      <h1>{{ heading }}</h1>
      <p>{{ text }}</p>
      <a class="information-page__back" routerLink="/">Retour à l’accueil</a>
    </section>
  `,
})
export class InformationPageComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly heading: string = this.route.snapshot.data['heading'] ?? 'Information';
  protected readonly text: string = this.route.snapshot.data['text'] ?? '';
}
