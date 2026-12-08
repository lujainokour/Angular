import { CartService } from '../services/cart';
import { unitPrice } from '../models/commerce';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { Product } from '../models/product';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-product-details',
  standalone: false,
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit, OnDestroy {
  product?: Product;
  loading = true;
  errorMessage = '';
  private routeSubscription?: Subscription;
  private productRequest?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService, public cart: CartService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  get discountedPrice(): number {
    if (!this.product) return 0;
    return unitPrice(this.product);
  }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      this.productRequest?.unsubscribe();
      this.product = undefined;
      this.errorMessage = '';
      this.loading = true;
      const rawId = params.get('id') || '';
      const id = Number(rawId);
      if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
        this.loading = false;
        this.errorMessage = 'Product not found.';
        this.changeDetector.markForCheck();
        return;
      }

      this.productRequest = this.productService.getProductById(id).subscribe({
        next: product => {
          this.product = product;
          this.loading = false;
          this.changeDetector.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.errorMessage = error.status === 404
            ? 'Product not found.'
            : 'Could not load product details. Please try again later.';
          this.changeDetector.markForCheck();
        },
      });
      this.changeDetector.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    this.productRequest?.unsubscribe();
  }
}
