import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminNavComponent } from '../shared/admin-nav.component';
import { Observable } from 'rxjs';
import { CategoryAdminService } from '../core/category-admin.service';
import type { Category } from '../core/models';

@Component({
  selector: 'app-admin-categories-page',
  imports: [AdminNavComponent, ReactiveFormsModule],
  template: `
    <section class="page narrow">
      <header class="page-header">
        <div>
          <p class="eyebrow">Administration</p>
          <h1>Catégories</h1>
          <p>Les catégories organisent le marché et les filtres de recherche.</p>
        </div>
      </header>
      <app-admin-nav />

      <form class="card add-form" [formGroup]="createForm" (ngSubmit)="create()">
        <div class="field">
          <label for="new-category">Nouvelle catégorie</label>
          <input id="new-category" formControlName="name" placeholder="Ex. Produits laitiers" />
          @if (createForm.controls.name.touched && createForm.controls.name.invalid) {
            <small class="field__error">Nom requis (100 caractères max.).</small>
          }
        </div>
        <button class="button button--primary" type="submit" [disabled]="busy()">Ajouter</button>
      </form>

      @if (message(); as text) {
        <p [class]="message()?.startsWith('✓') ? 'form-success' : 'form-error'" role="status">{{ text }}</p>
      }

      @if (service.loading()) {
        <div class="state-card" role="status"><span class="loader"></span>Chargement…</div>
      } @else if (service.error()) {
        <div class="state-card state-card--error" role="alert">
          <p>{{ service.error() }}</p>
          <button class="button button--secondary" type="button" (click)="service.load()">Réessayer</button>
        </div>
      } @else {
        <ul class="card list">
          @for (category of service.categories(); track category.id) {
            <li>
              @if (editingId() === category.id) {
                <form class="inline-edit" [formGroup]="editForm" (ngSubmit)="saveEdit(category)">
                  <label class="sr-only" [for]="'edit-' + category.id">Nom de la catégorie</label>
                  <input [id]="'edit-' + category.id" formControlName="name" />
                  <button class="button button--primary button--sm" type="submit" [disabled]="busy() || editForm.invalid">Enregistrer</button>
                  <button class="button button--secondary button--sm" type="button" (click)="editingId.set(null)">Annuler</button>
                </form>
              } @else {
                <div class="item">
                  <span class="item__name">{{ category.name }}</span>
                  <code>{{ category.slug }}</code>
                </div>
                <div class="actions">
                  @if (pendingDeleteId() === category.id) {
                    <span class="confirm">Supprimer ?</span>
                    <button class="button button--danger button--sm" type="button" [disabled]="busy()" (click)="remove(category)">Oui</button>
                    <button class="button button--secondary button--sm" type="button" (click)="pendingDeleteId.set(null)">Non</button>
                  } @else {
                    <button class="button button--secondary button--sm" type="button" (click)="startEdit(category)">Renommer</button>
                    <button class="button button--ghost button--sm danger-text" type="button" (click)="pendingDeleteId.set(category.id)">Supprimer</button>
                  }
                </div>
              }
            </li>
          } @empty {
            <li class="empty">Aucune catégorie. Ajoutez la première ci-dessus.</li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .narrow { max-width: 46rem; }
    .back-link { display: inline-block; margin-bottom: 1rem; color: var(--muted); font-size: .9rem; text-decoration: none; }
    .add-form { display: flex; align-items: flex-end; gap: .75rem; margin-bottom: 1.25rem; padding: 1.25rem; }
    .add-form .field { flex: 1; }
    .list { margin: 0; padding: .25rem 0; list-style: none; }
    .list li { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3.75rem; padding: .6rem 1.25rem; border-bottom: 1px solid var(--line); }
    .list li:last-child { border-bottom: 0; }
    .item { display: flex; align-items: center; gap: .75rem; min-width: 0; }
    .item__name { font-weight: 600; }
    code { padding: .15rem .45rem; border-radius: .4rem; background: var(--surface-2); color: var(--muted); font-size: .75rem; }
    .actions, .inline-edit { display: flex; align-items: center; gap: .4rem; }
    .inline-edit { flex: 1; }
    .inline-edit input { flex: 1; min-width: 0; }
    .confirm { color: var(--danger); font-size: .85rem; font-weight: 600; }
    .danger-text { color: var(--danger); }
    .danger-text:hover:not(:disabled) { background: var(--danger-pale); }
    .empty { justify-content: center !important; color: var(--muted); }
    @media (max-width: 560px) { .add-form, .list li { flex-direction: column; align-items: stretch; } }
  `,
})
export class AdminCategoriesPageComponent implements OnInit {
  protected readonly service = inject(CategoryAdminService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly busy = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly editingId = signal<string | null>(null);
  protected readonly pendingDeleteId = signal<string | null>(null);

  protected readonly createForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
  });
  protected readonly editForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
  });

  ngOnInit() {
    this.service.load();
  }

  protected create() {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }
    const name = this.createForm.getRawValue().name.trim();
    this.run(this.service.create(name), `✓ Catégorie « ${name} » ajoutée.`, () => this.createForm.reset());
  }

  protected startEdit(category: Category) {
    this.pendingDeleteId.set(null);
    this.editForm.setValue({ name: category.name });
    this.editingId.set(category.id);
  }

  protected saveEdit(category: Category) {
    const name = this.editForm.getRawValue().name.trim();
    this.run(this.service.update(category.id, name), `✓ « ${category.name} » renommée en « ${name} ».`, () =>
      this.editingId.set(null),
    );
  }

  protected remove(category: Category) {
    this.run(this.service.remove(category.id), `✓ « ${category.name} » supprimée.`, () =>
      this.pendingDeleteId.set(null),
    );
  }

  private run(request: Observable<unknown>, success: string, done: () => void) {
    this.busy.set(true);
    this.message.set(null);
    request.subscribe({
      next: () => {
        this.message.set(success);
        this.busy.set(false);
        done();
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.pendingDeleteId.set(null);
        this.message.set(
          error instanceof HttpErrorResponse && error.status === 409
            ? 'Opération impossible : nom déjà utilisé, ou catégorie encore liée à des offres.'
            : 'L’opération a échoué. Réessayez.',
        );
      },
    });
  }
}
