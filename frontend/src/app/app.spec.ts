import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show the Barkaa navigation and page outlet', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('Barkaa');
    const cartButton = compiled.querySelector<HTMLButtonElement>('button.cart-link');
    expect(cartButton?.textContent?.replace(/\s+/g, ' ')).toContain('Panier (0)');
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('opens the cart drawer from the header cart button', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const drawer = compiled.querySelector('app-cart-drawer [role="dialog"]');
    expect(drawer?.hasAttribute('inert')).toBeTrue();

    compiled.querySelector<HTMLButtonElement>('button.cart-link')!.click();
    fixture.detectChanges();

    expect(drawer?.hasAttribute('inert')).toBeFalse();
    expect(drawer?.textContent).toContain('Votre panier');
  });
});
