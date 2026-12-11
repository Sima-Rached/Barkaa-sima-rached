import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { INFO_PAGES, type InfoPageKey } from '../core/info-pages';
import { InformationPageComponent } from './information-page.component';

describe('InformationPageComponent', () => {
  function render(page: InfoPageKey) {
    TestBed.configureTestingModule({
      imports: [InformationPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { page }, fragment: null } } },
      ],
    });
    const fixture = TestBed.createComponent(InformationPageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('gives every page content and unique section ids', () => {
    for (const page of Object.values(INFO_PAGES)) {
      expect(page.sections.length).toBeGreaterThan(0);
      expect(new Set(page.sections.map((s) => s.id)).size).toBe(page.sections.length);
    }
  });

  it('renders the steps of « Comment ça marche »', () => {
    const element = render('comment-ca-marche');
    expect(element.querySelector('h1')?.textContent).toContain('Du panier au retrait');
    expect(element.querySelectorAll('.info-step').length).toBe(8);
    expect(element.querySelector('.info-cta a')?.getAttribute('href')).toBe('/marketplace');
  });

  it('shows a table of contents and the update date on legal pages', () => {
    const element = render('conditions');
    expect(element.querySelectorAll('.info-toc li').length).toBe(INFO_PAGES.conditions.sections.length);
    expect(element.textContent).toContain('Dernière mise à jour');
  });

  it('flags missing legal details as « À confirmer »', () => {
    const element = render('mentions-legales');
    expect(element.querySelectorAll('.info-pending').length).toBeGreaterThan(0);
    expect(element.textContent).toContain('Grand Tunis');
  });
});
