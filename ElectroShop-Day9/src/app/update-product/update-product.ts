import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Product } from '../models/product';
import { ProductService } from '../services/product';

@Component({
  selector: 'app-update-product', standalone: false,
  templateUrl: './update-product.html', styleUrl: './update-product.css',
})
export class UpdateProduct implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    description: ['', [Validators.required, Validators.pattern(/[\s\S]*\S[\s\S]*/)]],
    price: [0, [Validators.required, Validators.min(0)]],
    brand: [''],
    category: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    stock: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    discountPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    thumbnail: ['', [Validators.required, Validators.pattern(/^https?:\/\/[^\s/]+[^\s]*$/)]],
  });
  product: Product | null = null;
  loading = true;
  saving = false;
  successMessage = '';
  errorMessage = '';

  constructor(private productService: ProductService, private route: ActivatedRoute,
    private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const id = params.get('id');
      if (id !== null) this.loadProduct(Number(id));
    });
  }

  loadProduct(id: number): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.product = null;
    if (!Number.isSafeInteger(id) || id < 1) {
      this.loading = false;
      this.errorMessage = 'Invalid product ID.';
      return;
    }
    this.loading = true;
    this.productService.getProductById(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: product => {
        this.product = product;
        this.form.patchValue({ ...product, brand: product.brand ?? '' });
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load this product. Return to Product Management and try again.';
        this.changeDetector.markForCheck();
      },
    });
  }

  updateProduct(): void {
    this.successMessage = '';
    this.errorMessage = '';
    if (!this.product || this.loading || this.saving) return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const values = this.form.getRawValue();
    const changes = { ...values, title: values.title.trim(), description: values.description.trim(),
      brand: values.brand.trim(), category: values.category.trim(), images: [values.thumbnail] };
    this.saving = true;
    this.productService.updateProduct(this.product.id, changes).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: product => {
        this.product = product;
        this.form.patchValue({ ...product, brand: product.brand ?? '' });
        this.form.markAsPristine();
        this.successMessage = 'Product updated successfully.';
        this.saving = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not update the product. Your edits are still here; please try again.';
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
