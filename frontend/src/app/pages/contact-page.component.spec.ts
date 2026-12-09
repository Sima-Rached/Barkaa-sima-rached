import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactPageComponent } from './contact-page.component';

describe('ContactPageComponent', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [ContactPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactPageComponent);
    fixture.detectChanges();
    return { fixture, page: fixture.nativeElement as HTMLElement, http: TestBed.inject(HttpTestingController) };
  }

  function fill(page: HTMLElement, id: string, value: string) {
    const field = page.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  it('shows the heading, the contact cards and the form', () => {
    const { page } = setup();
    expect(page.querySelector('h1')?.textContent).toContain('Une question');
    expect(page.querySelectorAll('.info-card').length).toBe(4);
    expect(page.querySelector('#contact-name')).toBeTruthy();
  });

  it('shows field errors and sends nothing when the form is invalid', () => {
    const { fixture, page, http } = setup();
    page.querySelector<HTMLButtonElement>('.contact-submit')!.click();
    fixture.detectChanges();
    expect(page.querySelector('#contact-email-error')?.textContent).toContain('adresse e-mail valide');
    http.expectNone('/api/contact');
  });

  it('fills the subject from a suggestion chip', () => {
    const { fixture, page } = setup();
    page.querySelector<HTMLButtonElement>('.contact-chip')!.click();
    fixture.detectChanges();
    expect(page.querySelector<HTMLInputElement>('#contact-subject')!.value).toBe('Question sur une offre');
  });

  it('posts the message and shows the confirmation', () => {
    const { fixture, page, http } = setup();
    fill(page, 'contact-name', 'Sana Test');
    fill(page, 'contact-email', 'sana@example.test');
    fill(page, 'contact-subject', 'Question');
    fill(page, 'contact-message', 'Bonjour, pouvez-vous m’aider ?');
    page.querySelector<HTMLButtonElement>('.contact-submit')!.click();
    http.expectOne('/api/contact').flush({ message: 'Votre message a bien été enregistré.' });
    fixture.detectChanges();
    expect(page.querySelector('.contact-success')?.textContent).toContain('bien été enregistré');
  });
});
