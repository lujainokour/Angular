import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, convertToParamMap, RouterModule } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BehaviorSubject } from 'rxjs';
import { ProductDetails } from './product-details';

describe('ProductDetails', () => {
  let http: HttpTestingController;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  const product = {
    id: 78, title: 'Test laptop', category: 'laptops', description: 'Laptop description',
    price: 100, discountPercentage: 15, brand: 'Test brand', rating: 4.5,
    stock: 3, thumbnail: 'test.png', sku: 'LAP-78', weight: 2,
    dimensions: { width: 30, height: 2, depth: 20 },
  };

  beforeEach(async () => {
    params = new BehaviorSubject(convertToParamMap({ id: '78' }));
    await TestBed.configureTestingModule({
      imports: [CommonModule, RouterModule.forRoot([])],
      declarations: [ProductDetails],
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { paramMap: params.asObservable() } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function setup() {
    const fixture = TestBed.createComponent(ProductDetails);
    fixture.detectChanges();
    return fixture;
  }

  it('requests the product by ID and displays details and discount calculation', async () => {
    const fixture = setup();
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
    const request = http.expectOne('https://dummyjson.com/products/78');
    expect(request.request.method).toBe('GET');
    request.flush(product);
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;
    for (const value of ['Test laptop', 'Laptop description', '$100.00', '$85.00', '15%', 'Test brand', '3 units', 'LAP-78']) {
      expect(text).toContain(value);
    }
    expect(fixture.componentInstance.discountedPrice).toBe(85);
  });

  it('does not invent missing specifications or a discount', async () => {
    const fixture = setup();
    http.expectOne('https://dummyjson.com/products/78').flush({
      ...product, discountPercentage: 0, stock: 0, brand: undefined,
      sku: undefined, weight: undefined, dimensions: undefined,
    });
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Out of stock');
    expect(text).toContain('$100.00');
    expect(text).not.toContain('Discounted price');
    expect(text).not.toContain('Product specifications');
    expect(fixture.nativeElement.querySelector('del')).toBeNull();
  });

  it('handles a missing product', async () => {
    const fixture = setup();
    http.expectOne('https://dummyjson.com/products/78')
      .flush({}, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Product not found.');
  });

  it('handles a connection error', async () => {
    const fixture = setup();
    http.expectOne('https://dummyjson.com/products/78')
      .flush({}, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Could not load product details');
  });

  it('rejects invalid IDs without sending an API request', async () => {
    params.next(convertToParamMap({ id: 'invalid' }));
    const fixture = setup();
    await fixture.whenStable();
    http.expectNone(request => request.url.startsWith('https://dummyjson.com/products/'));
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Product not found.');
  });

  it('cancels the old request when the product ID changes', async () => {
    const fixture = setup();
    const oldRequest = http.expectOne('https://dummyjson.com/products/78');
    params.next(convertToParamMap({ id: '79' }));
    expect(oldRequest.cancelled).toBe(true);
    http.expectOne('https://dummyjson.com/products/79').flush({ ...product, id: 79, title: 'Another laptop' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Another laptop');
  });
});
