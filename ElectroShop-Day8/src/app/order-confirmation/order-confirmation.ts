import { Component } from '@angular/core';
import { OrderService } from '../services/order';
import { subtotal } from '../models/commerce';

@Component({ selector: 'app-order-confirmation', standalone: false, templateUrl: './order-confirmation.html' })
export class OrderConfirmationPage {
  readonly subtotal = subtotal;
  constructor(public orders: OrderService) {}
}
