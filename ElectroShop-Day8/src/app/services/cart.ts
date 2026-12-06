import { afterNextRender, computed, Injectable, signal } from '@angular/core';
import { Product } from '../models/product';
import { CartItem, electronicsCategories, orderTotal, subtotal, unitPrice } from '../models/commerce';

@Injectable({ providedIn: 'root' })
export class CartService {
  private state = signal<CartItem[]>([]);
  readonly items = this.state.asReadonly();
  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly total = computed(() => orderTotal(this.items()));
  readonly ready = signal(false);
  readonly unitPrice = unitPrice;
  readonly subtotal = subtotal;
  message = signal('');

  constructor() {
    afterNextRender(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem('electroshop-cart') || '[]');
        if (Array.isArray(stored)) {
          const seen = new Set<number>();
          this.state.set(stored.filter((item): item is CartItem => {
            const p = item?.product;
            if (!p || !Number.isSafeInteger(p.id) || p.id <= 0 || seen.has(p.id)
              || !electronicsCategories.includes(p.category) || typeof p.title !== 'string'
              || typeof p.thumbnail !== 'string' || !Number.isFinite(p.price) || p.price < 0
              || !Number.isFinite(p.discountPercentage) || p.discountPercentage < 0 || p.discountPercentage > 100
              || !Number.isSafeInteger(p.stock) || p.stock < 1
              || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > p.stock) return false;
            seen.add(p.id);
            return true;
          }));
        }
      } catch { /* Storage is optional. */ }
      this.ready.set(true);
    });
  }

  add(product: Product): void {
    if (!this.ready()) return;
    const current = this.items().find(item => item.product.id === product.id);
    const quantity = (current?.quantity || 0) + 1;
    if (!Number.isSafeInteger(product.stock) || quantity > product.stock) {
      this.message.set('No more stock available for ' + product.title + '.');
      return;
    }
    this.save(current
      ? this.items().map(item => item.product.id === product.id ? { product, quantity } : item)
      : [...this.items(), { product, quantity }]);
    this.message.set(product.title + ' added to cart.');
  }

  setQuantity(id: number, quantity: number): void {
    const item = this.items().find(entry => entry.product.id === id);
    if (!item || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > item.product.stock) {
      this.message.set('Choose a whole quantity within the available stock.');
      return;
    }
    this.save(this.items().map(entry => entry.product.id === id ? { ...entry, quantity } : entry));
    this.message.set('Cart updated.');
  }

  remove(id: number): void {
    this.save(this.items().filter(item => item.product.id !== id));
    this.message.set('Product removed from cart.');
  }

  clear(): void { this.save([]); }

  private save(items: CartItem[]): void {
    this.state.set(items);
    try { localStorage.setItem('electroshop-cart', JSON.stringify(items)); } catch { /* Storage is optional. */ }
  }
}
