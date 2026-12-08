import { Component } from '@angular/core';
import { CartService } from '../services/cart';

@Component({ selector: 'app-cart', standalone: false, templateUrl: './cart.html' })
export class Cart {
  constructor(public cart: CartService) {}
  update(id: number, value: string): void {
    this.cart.setQuantity(id, Number(value));
  }
}
