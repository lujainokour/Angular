import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = 'https://dummyjson.com/products';

  // DummyJSON simulates mutations; keep successful responses until the app reloads.
  private updates = new Map<number, Product>();
  private deletedIds = new Set<number>();

  constructor(private http: HttpClient) {}

  updateProduct(id: number, changes: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(this.apiUrl + '/' + id, changes).pipe(
      tap(product => this.updates.set(id, product))
    );
  }

  deleteProduct(id: number): Observable<Product & { isDeleted: boolean; deletedOn: string }> {
    return this.http.delete<Product & { isDeleted: boolean; deletedOn: string }>(this.apiUrl + '/' + id).pipe(
      tap(() => { this.deletedIds.add(id); this.updates.delete(id); })
    );
  }

  getProducts(): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(this.apiUrl + '?limit=0').pipe(
      map(data => ({ ...data, products: data.products
        .filter(product => !this.deletedIds.has(product.id))
        .map(product => this.updates.get(product.id) ?? product) }))
    );
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(this.apiUrl + '/' + id).pipe(
      map(product => this.updates.get(id) ?? product)
    );
  }

  getProductsByCategory(category: string): Observable<{ products: Product[] }> {
    return this.http.get<{ products: Product[] }>(
      this.apiUrl + '/category/' + encodeURIComponent(category) + '?limit=0'
    );
  }
}
