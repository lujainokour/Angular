import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../models/product';
import { electronicsCategories, unitPrice } from '../models/commerce';
import { ProductService } from '../services/product';
import { CartService } from '../services/cart';

@Component({ selector: 'app-offers', standalone: false, templateUrl: './offers.html' })
export class Offers implements OnInit {
  products: Product[] = [];
  loading = true;
  errorMessage = '';
  readonly unitPrice = unitPrice;
  private destroyRef = inject(DestroyRef);
  constructor(private productService: ProductService, public cart: CartService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
    this.productService.getProducts().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: data => {
        this.products = data.products.filter(p => electronicsCategories.includes(p.category) && p.discountPercentage > 0);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load special offers. Please try again later.';
        this.cdr.markForCheck();
      },
    });
  }
}
