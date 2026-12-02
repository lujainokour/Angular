import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  // All the products of the shop live here (only in this service)
  products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      description: 'A fast laptop for study and work.',
      price: 900,
      category: 'Computers',
      image: 'https://placehold.co/300x200/orange/white?text=Laptop',
      isAvailable: true,
      discount: 10
    },
    {
      id: 2,
      name: 'Smartphone',
      description: 'A smartphone with a great camera.',
      price: 600,
      category: 'Phones',
      image: 'https://placehold.co/300x200/orange/white?text=Smartphone',
      isAvailable: true,
      discount: 0
    },
    {
      id: 3,
      name: 'Headphones',
      description: 'Wireless headphones with clear sound.',
      price: 120,
      category: 'Audio',
      image: 'https://placehold.co/300x200/orange/white?text=Headphones',
      isAvailable: true,
      discount: 15
    },
    {
      id: 4,
      name: 'Smart Watch',
      description: 'A watch that counts your steps.',
      price: 200,
      category: 'Wearables',
      image: 'https://placehold.co/300x200/orange/white?text=Smart+Watch',
      isAvailable: true,
      discount: 0
    },
    {
      id: 5,
      name: 'Tablet',
      description: 'A light tablet for reading and games.',
      price: 400,
      category: 'Computers',
      image: 'https://placehold.co/300x200/orange/white?text=Tablet',
      isAvailable: true,
      discount: 5
    },
    {
      id: 6,
      name: 'Camera',
      description: 'A digital camera for beautiful photos.',
      price: 750,
      category: 'Cameras',
      image: 'https://placehold.co/300x200/orange/white?text=Camera',
      isAvailable: false,
      discount: 0
    },
    {
      id: 7,
      name: 'Speaker',
      description: 'A small Bluetooth speaker.',
      price: 80,
      category: 'Audio',
      image: 'https://placehold.co/300x200/orange/white?text=Speaker',
      isAvailable: false,
      discount: 20
    },
    {
      id: 8,
      name: 'Keyboard',
      description: 'A keyboard with soft keys.',
      price: 50,
      category: 'Accessories',
      image: 'https://placehold.co/300x200/orange/white?text=Keyboard',
      isAvailable: false,
      discount: 0
    }
  ];

  // Return all products
  getProducts(): Product[] {
    return this.products;
  }

  // Return the product that has this id (or undefined if not found)
  getProductById(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  // Add a new product to the array
  addProduct(product: Product): void {
    this.products.push(product);
  }

  // Replace the product that has this id with the updated product
  updateProduct(id: number, updatedProduct: Product): void {
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.products[index] = updatedProduct;
    }
  }

  // Remove the product that has this id
  deleteProduct(id: number): void {
    this.products = this.products.filter(p => p.id !== id);
  }

  // Return the products as an Observable
  getProductsObservable(): Observable<Product[]> {
    return of(this.products);
  }

  // Count all products and the available products
  getProductCount(): Observable<{ total: number; available: number }> {
    let available = 0;
    for (const p of this.products) {
      if (p.isAvailable) {
        available++;
      }
    }
    return of({ total: this.products.length, available: available });
  }
}
