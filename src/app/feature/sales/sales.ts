
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { SaleService } from '../../core/services/sale.service';
import { ProductService } from '../../core/services/product.service';
import { Sale, SalePayload, PaymentMethod } from '../../core/models/sale.model';
import { Product } from '../../core/models/product.model';

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sales.html',
  styleUrl: './sales.scss'
})
export class Sales implements OnInit {
  private readonly saleService = inject(SaleService);
  private readonly productService = inject(ProductService);

  protected readonly products = signal<Product[]>([]);
  protected readonly sales = signal<Sale[]>([]);
  protected readonly cart = signal<CartItem[]>([]);

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);

  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected readonly selectedProductId = signal('');
  protected readonly selectedQuantity = signal('1');
  protected readonly paymentMethod = signal<PaymentMethod>('cash');

  protected readonly showHistory = signal(true);
  protected readonly selectedSale = signal<Sale | null>(null);
  protected readonly search = signal('');

  protected readonly availableProducts = computed(() =>
    this.products().filter(product =>
      product.is_active && product.quantity > 0
    )
  );

    subtotal(item: CartItem): number {
    return Number(item.product.selling_price) * item.quantity;
  }

  protected readonly filteredProducts = computed(() => {
    const term = this.search().trim().toLowerCase();

    return this.availableProducts().filter(product =>
      !term ||
      product.name.toLowerCase().includes(term) ||
      product.reference.toLowerCase().includes(term)
    );
  });

  protected readonly cartTotal = computed(() =>
    this.cart().reduce(
      (total, item) =>
        total + Number(item.product.selling_price) * item.quantity,
      0
    )
  );

  protected readonly cartCount = computed(() =>
    this.cart().reduce((total, item) => total + item.quantity, 0)
  );

  ngOnInit(): void {
    this.loadProducts();
    this.loadSales();
  }

  loadProducts(): void {
    this.productService.getAll().subscribe({
      next: products => this.products.set(products),
      error: () => this.errorMessage.set(
        'Impossible de charger les produits.'
      )
    });
  }

  loadSales(): void {
    this.loading.set(true);

    this.saleService.getAll().subscribe({
      next: sales => {
        this.sales.set(sales);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Impossible de charger les ventes.'
        );
      }
    });
  }

  addToCart(): void {
    const id = Number(this.selectedProductId());
    const quantity = Number(this.selectedQuantity());

    if (!id || !Number.isInteger(quantity) || quantity <= 0) {
      this.errorMessage.set('Sélectionnez un produit et une quantité valide.');
      return;
    }

    const product = this.products().find(item => item.id === id);

    if (!product || !product.is_active) {
      this.errorMessage.set('Ce produit est indisponible.');
      return;
    }

    const existing = this.cart().find(item => item.product.id === id);
    const alreadyAdded = existing?.quantity ?? 0;

    if (alreadyAdded + quantity > product.quantity) {
      this.errorMessage.set(
        `Stock insuffisant. Disponible : ${product.quantity - alreadyAdded}.`
      );
      return;
    }

    this.cart.update(items => {
      if (existing) {
        return items.map(item =>
          item.product.id === id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...items, { product, quantity }];
    });

    this.selectedProductId.set('');
    this.selectedQuantity.set('1');
    this.errorMessage.set('');
  }

  changeQuantity(productId: number, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const item = this.cart().find(
      cartItem => cartItem.product.id === productId
    );

    if (!item) return;

    if (quantity > item.product.quantity) {
      this.errorMessage.set(
        `Stock insuffisant pour ${item.product.name}.`
      );
      return;
    }

    this.cart.update(items =>
      items.map(cartItem =>
        cartItem.product.id === productId
          ? { ...cartItem, quantity }
          : cartItem
      )
    );

    this.errorMessage.set('');
  }

  removeFromCart(productId: number): void {
    this.cart.update(items =>
      items.filter(item => item.product.id !== productId)
    );
  }

  clearCart(): void {
    this.cart.set([]);
    this.errorMessage.set('');
  }

  submitSale(): void {
    if (this.cart().length === 0) {
      this.errorMessage.set('Le panier est vide.');
      return;
    }

    const payload: SalePayload = {
      payment_method: this.paymentMethod(),
      items: this.cart().map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    };

    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.saleService.create(payload).subscribe({
      next: response => {
        this.saving.set(false);
        this.successMessage.set(
          response.message || 'Vente enregistrée avec succès.'
        );

        this.cart.set([]);
        this.selectedProductId.set('');
        this.selectedQuantity.set('1');

        this.loadProducts();
        this.loadSales();
      },
      error: error => {
        this.saving.set(false);

        const errors = error.error?.errors;
        const firstError = errors
          ? Object.values(errors).flat()[0]
          : null;

        this.errorMessage.set(
          String(firstError || error.error?.message ||
            'Impossible d’enregistrer la vente.')
        );

        this.loadProducts();
      }
    });
  }

  viewSale(sale: Sale): void {
    this.saleService.getById(sale.id).subscribe({
      next: result => this.selectedSale.set(result),
      error: error => this.errorMessage.set(
        error.error?.message || 'Impossible de charger cette vente.'
      )
    });
  }

  closeSaleDetails(): void {
    this.selectedSale.set(null);
  }

  formatPrice(value: number | string): string {
    return new Intl.NumberFormat('fr-FR').format(Number(value)) + ' FCFA';
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleString('fr-FR');
  }

  paymentLabel(method: PaymentMethod): string {
    const labels: Record<PaymentMethod, string> = {
      cash: 'Espèces',
      wave: 'Wave',
      orange_money: 'Orange Money',
      card: 'Carte bancaire'
    };

    return labels[method] ?? method;
  }
}
