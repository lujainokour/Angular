import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { routes } from './app-routing-module';
import { App } from './app';
import { Products } from './products/products';
import { ProductDetails } from './product-details/product-details';
import { Offers } from './offers/offers';
import { Cart } from './cart/cart';
import { Checkout } from './checkout/checkout';
import { OrderConfirmationPage } from './order-confirmation/order-confirmation';
import { CartService } from './services/cart';
import { OrderService } from './services/order';
import { orderTotal, subtotal, unitPrice } from './models/commerce';

const laptop = {
  id: 78, category: 'laptops', title: 'Test laptop', description: 'Laptop description',
  price: 100, rating: 4, discountPercentage: 10, stock: 3, thumbnail: 'test.png',
};
const customer = { name: 'Demo Customer', email: 'demo@example.com', phone: '+962790000000', address: 'Demo Street 12' };

describe('Commerce flow', () => {
  let http: HttpTestingController;
  let cart: CartService;

  beforeEach(async () => {
    try { localStorage.clear(); sessionStorage.clear(); } catch {}
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterModule.forRoot(routes)],
      declarations: [App, Products, ProductDetails, Offers, Cart, Checkout, OrderConfirmationPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    cart = TestBed.inject(CartService);
  });

  afterEach(() => http.verify());

  async function open(url: string) {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    fixture.detectChanges();
    return fixture;
  }

  it('completes catalog → cart → checkout → POST → confirmation and clears the cart', async () => {
    const fixture = await open('/');
    http.expectOne('https://dummyjson.com/products?limit=0').flush({ products: [laptop] });
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.product-card button').click();
    await fixture.whenStable();
    expect(cart.count()).toBe(1);
    await TestBed.inject(Router).navigateByUrl('/cart');
    await fixture.whenStable();
    const quantity = fixture.nativeElement.querySelector('input[type="number"]');
    quantity.value = '2';
    quantity.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(cart.total()).toBe(180);
    expect(fixture.nativeElement.textContent).toContain('$180.00');
    fixture.nativeElement.querySelector('a[href="/checkout"]').click();
    await fixture.whenStable();

    for (const [key, value] of Object.entries(customer)) {
      const input = fixture.nativeElement.querySelector('[formControlName="' + key + '"]');
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const request = http.expectOne('https://dummyjson.com/carts/add');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      userId: 1, products: [{ id: 78, quantity: 2 }], customer, totalPrice: 180,
    });
    request.flush({ id: 51 });
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/order-confirmation');
    const text = fixture.nativeElement.textContent;
    for (const value of ['Order confirmed!', '51', customer.name, customer.address, 'Test laptop × 2', '$180.00']) {
      expect(text).toContain(value);
    }
    expect(cart.items()).toEqual([]);
  });

  it('filters offers to discounted electronics and displays both prices', async () => {
    const fixture = await open('/offers');
    http.expectOne('https://dummyjson.com/products?limit=0').flush({
      products: [laptop, { ...laptop, id: 79, discountPercentage: 0 }, { ...laptop, id: 1, category: 'beauty' }],
    });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('$100.00');
    expect(fixture.nativeElement.textContent).toContain('$90.00');
    expect(fixture.nativeElement.textContent).toContain('10% off');
  });

  it('blocks invalid forms, prevents double submission, and preserves the cart after failure', async () => {
    const fixture = await open('/checkout');
    await fixture.whenStable();
    cart.add(laptop);
    await fixture.whenStable();
    const outlet = fixture.nativeElement.querySelector('app-checkout');
    expect(outlet).toBeTruthy();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    http.expectNone('https://dummyjson.com/carts/add');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('.error').length).toBe(4);

    for (const [key, value] of Object.entries(customer)) {
      const input = fixture.nativeElement.querySelector('[formControlName="' + key + '"]');
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    const form = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    http.expectOne('https://dummyjson.com/carts/add').flush({}, { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    expect(cart.count()).toBe(1);
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Your cart is saved');
    expect(TestBed.inject(OrderService).confirmation()).toBeNull();

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    http.expectOne('https://dummyjson.com/carts/add').flush({ id: 52 });
    await fixture.whenStable();
    expect(cart.count()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Order confirmed!');
  });

  it('shows safe empty states for cart, checkout, and confirmation', async () => {
    const fixture = await open('/cart');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Your cart is empty.');
    await TestBed.inject(Router).navigateByUrl('/checkout');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
    await TestBed.inject(Router).navigateByUrl('/order-confirmation');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No order to display');
  });

  it('merges products, enforces stock and integer quantities, and removes items', async () => {
    const fixture = await open('/cart');
    await fixture.whenStable();
    cart.add(laptop);
    cart.add(laptop);
    expect(cart.items().length).toBe(1);
    expect(cart.count()).toBe(2);
    for (const invalid of [0, -1, 1.5, 4, NaN]) cart.setQuantity(laptop.id, invalid);
    expect(cart.count()).toBe(2);
    cart.setQuantity(laptop.id, 3);
    cart.add(laptop);
    expect(cart.count()).toBe(3);
    cart.remove(laptop.id);
    expect(cart.total()).toBe(0);
    cart.add({ ...laptop, stock: 0 });
    expect(cart.count()).toBe(0);
  });

  it('uses consistent cent rounding for discounts, quantities, and totals', () => {
    const product = { ...laptop, price: 19.99, discountPercentage: 15 };
    expect(unitPrice(product)).toBe(16.99);
    expect(subtotal({ product, quantity: 3 })).toBe(50.97);
    expect(orderTotal([{ product, quantity: 3 }, { product: laptop, quantity: 2 }])).toBe(230.97);
  });
});
