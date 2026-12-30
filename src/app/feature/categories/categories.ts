import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CategoryService } from '../../core/services/category.service';
import { Category, CategoryPayload } from '../../core/models/category.model';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class Categories implements OnInit {
  private readonly categoryService = inject(CategoryService);

  protected readonly categories = signal<Category[]>([]);
  protected readonly search = signal('');
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected readonly showForm = signal(false);
  protected readonly editingId = signal<number | null>(null);

  protected readonly name = signal('');
  protected readonly description = signal('');

  protected readonly filteredCategories = computed(() => {
    const term = this.search().trim().toLowerCase();

    if (!term) return this.categories();

    return this.categories().filter(category =>
      category.name.toLowerCase().includes(term) ||
      (category.description || '').toLowerCase().includes(term)
    );
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.categoryService.getAll().subscribe({
      next: categories => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Impossible de charger les catégories.'
        );
      }
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.name.set('');
    this.description.set('');
    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  openEdit(category: Category): void {
    this.editingId.set(category.id);
    this.name.set(category.name);
    this.description.set(category.description || '');
    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  saveCategory(): void {
    const categoryName = this.name().trim();

    if (!categoryName) {
      this.errorMessage.set('Le nom de la catégorie est obligatoire.');
      return;
    }

    const payload: CategoryPayload = {
      name: categoryName,
      description: this.description().trim() || null
    };

    this.saving.set(true);
    this.errorMessage.set('');

    const id = this.editingId();

    const request = id
      ? this.categoryService.update(id, payload)
      : this.categoryService.create(payload);

    request.subscribe({
      next: response => {
        this.saving.set(false);
        this.closeForm();
        this.successMessage.set(
          response.message || 'Opération effectuée avec succès.'
        );
        this.loadCategories();
      },
      error: error => {
        this.saving.set(false);

        const validationErrors = error.error?.errors;

        if (validationErrors?.name?.length) {
          this.errorMessage.set(validationErrors.name[0]);
        } else {
          this.errorMessage.set(
            error.error?.message || 'Une erreur est survenue.'
          );
        }
      }
    });
  }

  deleteCategory(category: Category): void {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la catégorie "${category.name}" ?`
    );

    if (!confirmed) return;

    this.categoryService.delete(category.id).subscribe({
      next: response => {
        this.successMessage.set(
          response.message || 'Catégorie supprimée avec succès.'
        );
        this.loadCategories();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.message ||
          'Impossible de supprimer cette catégorie.'
        );
      }
    });
  }
}
