import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = 'https://dummyjson.com/products';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(this.apiUrl + '?limit=0');
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(this.apiUrl + '/' + id);
  }

  getProductsByCategory(category: string): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(
      this.apiUrl + '/category/' + encodeURIComponent(category) + '?limit=0'
    );
  }
}
