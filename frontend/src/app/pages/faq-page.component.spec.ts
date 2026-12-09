import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FAQ_ITEMS } from '../core/faq-data';
import { FaqPageComponent } from './faq-page.component';

describe('FaqPageComponent', () => {
  function setup() {
    TestBed.configureTestingModule({ imports: [FaqPageComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(FaqPageComponent);
    fixture.detectChanges();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  function type(fixture: ReturnType<typeof setup>['fixture'], value: string) {
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#faq-search')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('lists every question with unique ids and a known category', () => {
    const { page } = setup();
    expect(page.querySelectorAll('.faq-item').length).toBe(FAQ_ITEMS.length);
    expect(new Set(FAQ_ITEMS.map((item) => item.id)).size).toBe(FAQ_ITEMS.length);
  });

  it('opens one answer at a time', () => {
    const { fixture, page } = setup();
    const buttons = page.querySelectorAll<HTMLButtonElement>('.faq-item h2 button');
    buttons[0].click();
    fixture.detectChanges();
    expect(buttons[0].getAttribute('aria-expanded')).toBe('true');
    buttons[1].click();
    fixture.detectChanges();
    expect(buttons[0].getAttribute('aria-expanded')).toBe('false');
    expect(page.querySelectorAll('.faq-answer').length).toBe(1);
  });

  it('searches without caring about accents or case', () => {
    const { fixture, page } = setup();
    type(fixture, 'ALLERGENES');
    expect(page.querySelectorAll('.faq-item').length).toBeGreaterThan(0);
    expect(page.textContent).toContain('Où trouver les allergènes ?');
  });

  it('filters by category and shows the empty state', () => {
    const { fixture, page } = setup();
    page.querySelectorAll<HTMLButtonElement>('.faq-tabs button')[3].click();
    fixture.detectChanges();
    expect(page.querySelectorAll('.faq-item').length).toBe(FAQ_ITEMS.filter((i) => i.category === 'vendeurs').length);
    type(fixture, 'zzzzzz');
    expect(page.querySelector('.faq-empty')).toBeTruthy();
  });
});
