import { afterNextRender, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CartItem, CartResponse, Customer, OrderConfirmation, orderTotal } from '../models/commerce';

@Injectable({ providedIn: 'root' })
export class OrderService {
  readonly confirmation = signal<OrderConfirmation | null>(null);

  constructor(private http: HttpClient) {
    afterNextRender(() => {
      if (this.confirmation()) return;
      try {
        const saved = JSON.parse(sessionStorage.getItem('electroshop-last-order') || 'null');
        if (saved && Number.isSafeInteger(saved.id) && saved.customer && Array.isArray(saved.items)
          && Number.isFinite(saved.total)) this.confirmation.set(saved);
      } catch { /* Confirmation still works without storage. */ }
    });
  }

  submit(customer: Customer, items: CartItem[]): Observable<CartResponse> {
    return this.http.post<CartResponse>('https://dummyjson.com/carts/add', {
      userId: 1,
      products: items.map(item => ({ id: item.product.id, quantity: item.quantity })),
      customer,
      totalPrice: orderTotal(items),
    });
  }

  remember(confirmation: OrderConfirmation): void {
    this.confirmation.set(confirmation);
    try { sessionStorage.setItem('electroshop-last-order', JSON.stringify(confirmation)); } catch { /* Storage is optional. */ }
  }
}
