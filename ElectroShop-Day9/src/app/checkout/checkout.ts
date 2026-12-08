import { ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CartService } from '../services/cart';
import { OrderService } from '../services/order';
import { orderTotal } from '../models/commerce';

@Component({ selector: 'app-checkout', standalone: false, templateUrl: './checkout.html' })
export class Checkout {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', [Validators.required, Validators.pattern(/^(?=(?:\D*\d){7,15}\D*$)\+?[\d\s()\-]{7,25}$/)]],
    address: ['', [Validators.required, Validators.pattern(/\S/), Validators.minLength(5), Validators.maxLength(500)]],
  });
  submitting = false;
  errorMessage = '';
  constructor(public cart: CartService, private orders: OrderService, private router: Router, private cdr: ChangeDetectorRef) {}

  submit(): void {
    if (this.submitting || !this.cart.ready() || !this.cart.items().length) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const customer = this.form.getRawValue();
    for (const key of Object.keys(customer) as (keyof typeof customer)[]) customer[key] = customer[key].trim();
    const items = this.cart.items().map(item => ({ product: { ...item.product }, quantity: item.quantity }));
    this.submitting = true;
    this.errorMessage = '';
    this.orders.submit(customer, items).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (!Number.isSafeInteger(response.id) || response.id < 1) {
          this.failed();
          return;
        }
        this.orders.remember({ id: response.id, customer, items, total: orderTotal(items) });
        this.cart.clear();
        this.submitting = false;
        this.cdr.markForCheck();
        void this.router.navigateByUrl('/order-confirmation');
      },
      error: () => this.failed(),
    });
  }

  private failed(): void {
    this.submitting = false;
    this.errorMessage = 'Order could not be submitted. Your cart is saved; please try again.';
    this.cdr.markForCheck();
  }
}
