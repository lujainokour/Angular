import { CartService } from '../services/cart';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Product } from '../models/product';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-products',
  standalone: false,
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products implements OnInit, OnDestroy {
  readonly categories = [
    { slug: 'laptops', name: 'Laptops' },
    { slug: 'smartphones', name: 'Smartphones' },
    { slug: 'tablets', name: 'Tablets' },
    { slug: 'mobile-accessories', name: 'Mobile Accessories' },
  ];
  selectedCategory = '';
  products: Product[] = [];
  loading = true;
  errorMessage = '';
  private productsRequest?: Subscription;

  constructor(
    private productService: ProductService, public cart: CartService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.selectCategory('');
  }

  selectCategory(category: string): void {
    this.productsRequest?.unsubscribe();
    this.selectedCategory = category;
    this.loading = true;
    this.errorMessage = '';
    this.products = [];

    const request = category
      ? this.productService.getProductsByCategory(category)
      : this.productService.getProducts();

    this.productsRequest = request.subscribe({
      next: data => {
        this.products = data.products.filter(product =>
          this.categories.some(item => item.slug === product.category)
        );
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load products. Please try again later.';
        this.changeDetector.markForCheck();
      },
    });
  }

  ngOnDestroy(): void {
    this.productsRequest?.unsubscribe();
  }
}
