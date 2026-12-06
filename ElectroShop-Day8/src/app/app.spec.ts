import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { App } from './app';
import { Products } from './products/products';
import { ProductDetails } from './product-details/product-details';
import { ProductService } from './services/product';
import { routes } from './app-routing-module';

describe('App routing', () => {
  const product = {
    id: 78, category: 'laptops', title: 'Test laptop', description: 'Laptop description',
    price: 100, rating: 4, discountPercentage: 10, stock: 5, thumbnail: 'test.png',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, RouterModule.forRoot(routes)],
      declarations: [App, Products, ProductDetails],
      providers: [{
        provide: ProductService,
        useValue: {
          getProducts: () => of({ products: [product] }),
          getProductById: (id: number) => of({ ...product, id }),
        },
      }],
    }).compileComponents();
  });

  it('opens product details from the catalog and returns to the catalog', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Electronics Products');
    const detailsLink = fixture.nativeElement.querySelector('.product-title-link');
    expect(detailsLink.getAttribute('href')).toBe('/products/78');
    detailsLink.click();
    await fixture.whenStable();
    expect(router.url).toBe('/products/78');
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Test laptop');
    fixture.nativeElement.querySelector('.back-link').click();
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(fixture.nativeElement.querySelector('app-products')).toBeTruthy();
  });

  it('opens a detail URL directly', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/products/78');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Test laptop');
    expect(fixture.nativeElement.querySelector('app-products')).toBeNull();
  });
});
