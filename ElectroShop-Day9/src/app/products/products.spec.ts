import { RouterModule } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Products } from './products';
import { Product } from '../models/product';

const makeProduct = (id: number, category: string): Product => ({
  id, category, title: 'Product ' + id, description: '', price: 100,
  rating: 4, discountPercentage: 10, stock: 5, thumbnail: 'test.png',
});

describe('Products', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, RouterModule.forRoot([])],
      declarations: [Products],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function setup() {
    const fixture = TestBed.createComponent(Products);
    fixture.detectChanges();
    return fixture;
  }

  it('filters non-electronics and displays products and prices', async () => {
    const fixture = setup();
    http.expectOne('https://dummyjson.com/products?limit=0').flush({
      products: [
        makeProduct(1, 'laptops'), makeProduct(2, 'smartphones'),
        makeProduct(3, 'tablets'), makeProduct(4, 'mobile-accessories'),
        makeProduct(5, 'beauty'),
      ],
    });
    await fixture.whenStable();
    expect(fixture.componentInstance.products.map(product => product.id)).toEqual([1, 2, 3, 4]);
    expect(fixture.nativeElement.querySelectorAll('.product-card').length).toBe(4);
    expect(fixture.nativeElement.textContent).toContain('$90.00');
  });

  it('requests a selected category and can return to all electronics', async () => {
    const fixture = setup();
    http.expectOne('https://dummyjson.com/products?limit=0').flush({ products: [] });
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('[data-category="laptops"]');
    button.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
    const request = http.expectOne('https://dummyjson.com/products/category/laptops?limit=0');
    expect(request.request.method).toBe('GET');
    request.flush({ products: [makeProduct(1, 'laptops')] });
    await fixture.whenStable();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelectorAll('.product-card').length).toBe(1);

    fixture.nativeElement.querySelector('[data-category=""]').click();
    http.expectOne('https://dummyjson.com/products?limit=0').flush({
      products: [makeProduct(2, 'smartphones')],
    });
    await fixture.whenStable();
    expect(fixture.componentInstance.selectedCategory).toBe('');
    expect(fixture.nativeElement.textContent).toContain('Product 2');
  });

  it('cancels an older request when another category is selected', async () => {
    const fixture = setup();
    const initialRequest = http.expectOne('https://dummyjson.com/products?limit=0');
    fixture.componentInstance.selectCategory('laptops');
    expect(initialRequest.cancelled).toBe(true);
    const laptopsRequest = http.expectOne('https://dummyjson.com/products/category/laptops?limit=0');
    fixture.componentInstance.selectCategory('tablets');
    expect(laptopsRequest.cancelled).toBe(true);
    http.expectOne('https://dummyjson.com/products/category/tablets?limit=0')
      .flush({ products: [makeProduct(3, 'tablets')] });
    await fixture.whenStable();
    expect(fixture.componentInstance.products.map(product => product.id)).toEqual([3]);
  });

  it('recovers from an error and shows a message for an empty category', async () => {
    const fixture = setup();
    http.expectOne('https://dummyjson.com/products?limit=0')
      .flush('Unavailable', { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent)
      .toContain('Could not load products');

    fixture.componentInstance.selectCategory('tablets');
    http.expectOne('https://dummyjson.com/products/category/tablets?limit=0').flush({ products: [] });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('No electronics products found.');
  });
});
