import { Component, inject } from '@angular/core';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  productService = inject(ProductService);

  featuredProducts: Product[] = [];
  totalCount = 0;
  availableCount = 0;

  // The constructor runs every time the user opens the Home page,
  // so the counts are always the current ones
  constructor() {
    // Take the first 3 products as featured products
    this.featuredProducts = this.productService.getProducts().slice(0, 3);

    this.productService.getProductCount().subscribe(count => {
      this.totalCount = count.total;
      this.availableCount = count.available;
    });
  }
}
