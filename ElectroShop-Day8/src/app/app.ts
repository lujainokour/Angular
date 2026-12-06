import { Component } from '@angular/core';
import { CartService } from './services/cart';

@Component({
  selector: 'app-root', standalone: false,
  styleUrl: './app.css', templateUrl: './app.html',
})
export class App {
  constructor(public cart: CartService) {}
}
