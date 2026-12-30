
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { Product, ProductPayload } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.scss'
})
export class Products implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  protected readonly products = signal<Product[]>([]);
  protected readonly categories = signal<Category[]>([]);

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly showForm = signal(false);

  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected readonly editingId = signal<number | null>(null);
  protected readonly search = signal('');
  protected readonly selectedCategory = signal('');

  protected readonly reference = signal('');
  protected readonly name = signal('');
  protected readonly categoryId = signal('');
  protected readonly description = signal('');
  protected readonly purchasePrice = signal('');
  protected readonly sellingPrice = signal('');
  protected readonly minStock = signal('5');
  protected readonly isActive = signal(true);

  protected readonly filteredProducts = computed(() => {
    const term = this.search().trim().toLowerCase();
    const category = this.selectedCategory();

    return this.products().filter(product => {
      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.reference.toLowerCase().includes(term);

      const matchesCategory =
        !category || product.category_id === Number(category);

      return matchesSearch && matchesCategory;
    });
  });

  protected readonly lowStockCount = computed(() =>
    this.products().filter(product => product.is_low_stock).length
  );

  protected readonly activeProductsCount = computed(() =>
    this.products().filter(product => product.is_active).length
  );

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: categories => this.categories.set(categories),
      error: () => this.errorMessage.set(
        'Impossible de charger les catégories.'
      )
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.productService.getAll().subscribe({
      next: products => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Impossible de charger les produits.'
        );
      }
    });
  }

  openCreate(): void {
    this.editingId.set(null);
    this.reference.set('');
    this.name.set('');
    this.categoryId.set('');
    this.description.set('');
    this.purchasePrice.set('');
    this.sellingPrice.set('');
    this.minStock.set('5');
    this.isActive.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  openEdit(product: Product): void {
    this.editingId.set(product.id);
    this.reference.set(product.reference);
    this.name.set(product.name);
    this.categoryId.set(String(product.category_id));
    this.description.set(product.description || '');
    this.purchasePrice.set(product.purchase_price);
    this.sellingPrice.set(product.selling_price);
    this.minStock.set(String(product.min_stock));
    this.isActive.set(product.is_active);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  saveProduct(): void {
    if (
      !this.reference().trim() ||
      !this.name().trim() ||
      !this.categoryId() ||
      !this.purchasePrice() ||
      !this.sellingPrice() ||
      !this.minStock()
    ) {
      this.errorMessage.set('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const purchase = Number(this.purchasePrice());
    const selling = Number(this.sellingPrice());
    const minimum = Number(this.minStock());

    if (
      !Number.isFinite(purchase) ||
      !Number.isFinite(selling) ||
      !Number.isInteger(minimum) ||
      purchase < 0 ||
      selling <= 0 ||
      minimum < 0
    ) {
      this.errorMessage.set('Veuillez saisir des valeurs numériques valides.');
      return;
    }

    const payload: ProductPayload = {
      category_id: Number(this.categoryId()),
      reference: this.reference().trim(),
      name: this.name().trim(),
      description: this.description().trim() || null,
      purchase_price: purchase,
      selling_price: selling,
      min_stock: minimum,
      is_active: this.isActive()
    };

    this.saving.set(true);
    this.errorMessage.set('');

    const id = this.editingId();

    const request = id
      ? this.productService.update(id, payload)
      : this.productService.create(payload);

    request.subscribe({
      next: response => {
        this.saving.set(false);
        this.closeForm();
        this.successMessage.set(
          response.message || 'Produit enregistré avec succès.'
        );
        this.loadProducts();
      },
      error: error => {
        this.saving.set(false);

        const errors = error.error?.errors;
        const firstError = errors
          ? Object.values(errors).flat()[0]
          : null;

        this.errorMessage.set(
          String(firstError || error.error?.message ||
            'Une erreur est survenue.')
        );
      }
    });
  }

  deleteProduct(product: Product): void {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le produit "${product.name}" ?`
    );

    if (!confirmed) return;

    this.productService.delete(product.id).subscribe({
      next: response => {
        this.successMessage.set(
          response.message || 'Produit supprimé avec succès.'
        );
        this.loadProducts();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.message ||
          'Impossible de supprimer ce produit. Vérifiez son historique.'
        );
      }
    });
  }

  formatPrice(value: number | string): string {
    return new Intl.NumberFormat('fr-FR').format(Number(value)) + ' FCFA';
  }
}
