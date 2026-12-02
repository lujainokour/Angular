import { Component, inject } from '@angular/core';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-products',
  standalone: false,
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent {
  productService = inject(ProductService);

  products: Product[] = [];

  constructor() {
    this.loadProducts();
  }

  // Get the products from the service using an Observable
  loadProducts(): void {
    this.productService.getProductsObservable().subscribe(data => {
      this.products = data;
    });
  }

  // Delete a product, then get the products again to refresh the list
  deleteProduct(id: number): void {
    this.productService.deleteProduct(id);
    this.loadProducts();
  }
}
