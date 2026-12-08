import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product';
import { Product } from '../models/product';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const product: Product = {
    id: 78, title: 'Laptop', description: 'Original', brand: 'Apple', category: 'laptops',
    price: 100, stock: 5, discountPercentage: 10, rating: 4, thumbnail: 'https://example.com/old.png',
  };

  it('uses PUT with the selected ID and keeps the response on subsequent GETs', () => {
    const changes = { title: 'Updated laptop', price: 120 };
    let result: Product | undefined;
    service.updateProduct(78, changes).subscribe(value => result = value);
    const put = http.expectOne('https://dummyjson.com/products/78');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual(changes);
    put.flush({ ...product, ...changes });
    expect(result?.title).toBe('Updated laptop');
    let items: Product[] = [];
    service.getProducts().subscribe(data => items = data.products);
    http.expectOne('https://dummyjson.com/products?limit=0').flush({ products: [product] });
    expect(items[0].price).toBe(120);
    service.getProductById(78).subscribe(value => result = value);
    http.expectOne('https://dummyjson.com/products/78').flush(product);
    expect(result?.title).toBe('Updated laptop');
  });

  it('removes a product only after DELETE succeeds and keeps it removed on refresh', () => {
    service.deleteProduct(78).subscribe();
    const request = http.expectOne('https://dummyjson.com/products/78');
    expect(request.request.method).toBe('DELETE');
    request.flush({ ...product, isDeleted: true, deletedOn: '2026-12-08' });
    let items: Product[] = [product];
    service.getProducts().subscribe(data => items = data.products);
    http.expectOne('https://dummyjson.com/products?limit=0').flush({ products: [product] });
    expect(items).toEqual([]);
  });

  it('preserves original data when PUT or DELETE fails', () => {
    service.updateProduct(78, { price: 500 }).subscribe({ error: () => {} });
    http.expectOne('https://dummyjson.com/products/78').flush('Failed', { status: 500, statusText: 'Error' });
    service.deleteProduct(78).subscribe({ error: () => {} });
    http.expectOne('https://dummyjson.com/products/78').flush('Failed', { status: 500, statusText: 'Error' });
    let items: Product[] = [];
    service.getProducts().subscribe(data => items = data.products);
    http.expectOne('https://dummyjson.com/products?limit=0').flush({ products: [product] });
    expect(items).toEqual([product]);
  });

  it('requests all products and returns the API response', () => {
    const response = { products: [] };
    let result: unknown;
    service.getProducts().subscribe(data => result = data);
    const request = http.expectOne('https://dummyjson.com/products?limit=0');
    expect(request.request.method).toBe('GET');
    request.flush(response);
    expect(result).toEqual(response);
  });
});
