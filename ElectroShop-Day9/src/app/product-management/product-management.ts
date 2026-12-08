import { ChangeDetectorRef, Component, DestroyRef, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../models/product';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-product-management', standalone: false,
  templateUrl: './product-management.html', styleUrl: './product-management.css',
})
export class ProductManagement implements OnInit {
  products: Product[] = [];
  loading = true;
  deleting = false;
  pendingDelete: Product | null = null;
  successMessage = '';
  errorMessage = '';
  private destroyRef = inject(DestroyRef);
  @ViewChild('confirmation') confirmation?: ElementRef<HTMLElement>;

  constructor(private productService: ProductService, private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadProducts(); }

  requestDelete(product: Product): void {
    this.pendingDelete = product;
    this.successMessage = '';
    this.errorMessage = '';
    this.changeDetector.detectChanges();
    this.confirmation?.nativeElement.focus();
  }

  loadProducts(): void {
    if (this.deleting) return;
    this.loading = true;
    this.errorMessage = '';
    this.productService.getProducts().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: data => {
        this.products = data.products;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load products. Please try again.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  cancelDelete(): void { if (!this.deleting) this.pendingDelete = null; }

  confirmDelete(): void {
    if (!this.pendingDelete || this.deleting) return;
    const product = this.pendingDelete;
    this.deleting = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.productService.deleteProduct(product.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.products = this.products.filter(item => item.id !== product.id);
        this.successMessage = product.title + ' deleted successfully.';
        this.pendingDelete = null;
        this.deleting = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not delete the product. Please try again.';
        this.deleting = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
