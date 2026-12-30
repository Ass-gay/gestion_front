
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { StockService } from '../../core/services/stock.service';
import { ProductService } from '../../core/services/product.service';
import { StockEntry, StockEntryPayload } from '../../core/models/stock-entry.model';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './stock.html',
  styleUrl: './stock.scss'
})
export class Stock implements OnInit {
  private readonly stockService = inject(StockService);
  private readonly productService = inject(ProductService);

  protected readonly entries = signal<StockEntry[]>([]);
  protected readonly products = signal<Product[]>([]);

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly showForm = signal(false);

  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected readonly search = signal('');
  protected readonly selectedProduct = signal('');

  protected readonly productId = signal('');
  protected readonly quantity = signal('');
  protected readonly purchasePrice = signal('');
  protected readonly entryDate = signal(new Date().toISOString().slice(0, 10));
  protected readonly note = signal('');

  protected readonly filteredEntries = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selected = this.selectedProduct();

    return this.entries().filter(entry => {
      const matchesSearch =
        !term ||
        entry.product?.name.toLowerCase().includes(term) ||
        entry.product?.reference.toLowerCase().includes(term);

      const matchesProduct =
        !selected || entry.product?.id === Number(selected);

      return matchesSearch && matchesProduct;
    });
  });

  protected readonly totalUnits = computed(() =>
    this.entries().reduce((total, entry) => total + Number(entry.quantity), 0)
  );

  protected readonly totalEntries = computed(() => this.entries().length);

  protected readonly lowStockProducts = computed(() =>
    this.products().filter(product => product.is_low_stock)
  );

  ngOnInit(): void {
    this.loadProducts();
    this.loadEntries();
  }

  loadProducts(): void {
    this.productService.getAll().subscribe({
      next: products => this.products.set(products),
      error: () => this.errorMessage.set(
        'Impossible de charger les produits.'
      )
    });
  }

  loadEntries(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.stockService.getAll().subscribe({
      next: entries => {
        this.entries.set(entries);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Impossible de charger les approvisionnements.'
        );
      }
    });
  }

  openCreate(): void {
    this.productId.set('');
    this.quantity.set('');
    this.purchasePrice.set('');
    this.entryDate.set(new Date().toISOString().slice(0, 10));
    this.note.set('');
    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  saveEntry(): void {
    const product = this.productId();
    const quantity = Number(this.quantity());
    const price = Number(this.purchasePrice());

    if (!product || !this.quantity() || !this.purchasePrice()) {
      this.errorMessage.set('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      this.errorMessage.set('La quantité doit être un entier positif et le prix valide.');
      return;
    }

    const payload: StockEntryPayload = {
      product_id: Number(product),
      quantity,
      purchase_price: price,
      entry_date: this.entryDate(),
      note: this.note().trim() || null
    };

    this.saving.set(true);
    this.errorMessage.set('');

    this.stockService.create(payload).subscribe({
      next: response => {
        this.saving.set(false);
        this.closeForm();

        this.successMessage.set(
          response.message || 'Approvisionnement enregistré avec succès.'
        );

        this.loadEntries();
        this.loadProducts();
      },
      error: error => {
        this.saving.set(false);

        const errors = error.error?.errors;
        const firstError = errors ? Object.values(errors).flat()[0] : null;

        this.errorMessage.set(
          String(firstError || error.error?.message ||
            'Impossible d’enregistrer cet approvisionnement.')
        );
      }
    });
  }

  formatPrice(value: number | string): string {
    return new Intl.NumberFormat('fr-FR').format(Number(value)) + ' FCFA';
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('fr-FR');
  }
}
