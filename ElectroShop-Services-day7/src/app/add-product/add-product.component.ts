import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-add-product',
  standalone: false,
  templateUrl: './add-product.component.html',
  styleUrl: './add-product.component.css',
})
export class AddProductComponent {
  productService = inject(ProductService);
  router = inject(Router);

  // These variables are connected to the form with ngModel
  name = '';
  description = '';
  price = 0;
  category = '';
  image = '';
  isAvailable = true;
  discount = 0;

  addProduct(): void {
    // 1. Build the new product object
    const newProduct: Product = {
      id: Date.now(), // 2. Unique id: the current time in milliseconds
      name: this.name,
      description: this.description,
      price: this.price,
      category: this.category,
      image: this.image,
      isAvailable: this.isAvailable,
      discount: this.discount
    };

    // 3. Save it in the service
    this.productService.addProduct(newProduct);

    // 4. Go to the products page
    this.router.navigate(['/products']);
  }
}
