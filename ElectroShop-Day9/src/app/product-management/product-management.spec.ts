import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductManagement } from './product-management';
import { UpdateProduct } from '../update-product/update-product';

const product = { id: 78, title: 'Laptop', description: 'Original', brand: 'Apple',
  category: 'laptops', price: 100, stock: 5, discountPercentage: 10, rating: 4,
  thumbnail: 'https://example.com/laptop.png' };
const url = 'https://dummyjson.com/products';

describe('Day 9 product management', () => {
  let http: HttpTestingController;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterModule.forRoot([])],
      declarations: [ProductManagement, UpdateProduct],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('shows every API product and waits for confirmation before deleting', async () => {
    const fixture = TestBed.createComponent(ProductManagement);
    fixture.detectChanges();
    http.expectOne(url + '?limit=0').flush({ products: [product, { ...product, id: 2, category: 'beauty' }] });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    fixture.componentInstance.pendingDelete = product;
    http.expectNone(req => req.method === 'DELETE');
    fixture.componentInstance.cancelDelete();
    expect(fixture.componentInstance.products.length).toBe(2);
    fixture.componentInstance.pendingDelete = product;
    fixture.componentInstance.confirmDelete();
    const request = http.expectOne(url + '/78');
    expect(request.request.method).toBe('DELETE');
    expect(fixture.componentInstance.products.length).toBe(2);
    request.flush({ ...product, isDeleted: true });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain('deleted');
  });

  it('keeps the row and displays an error when deletion fails', async () => {
    const fixture = TestBed.createComponent(ProductManagement);
    fixture.detectChanges();
    http.expectOne(url + '?limit=0').flush({ products: [product] });
    fixture.componentInstance.pendingDelete = product;
    fixture.componentInstance.confirmDelete();
    http.expectOne(url + '/78').flush('Error', { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(fixture.componentInstance.products.length).toBe(1);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('loads details by ID, rejects invalid input, and shows the PUT response', async () => {
    const fixture = TestBed.createComponent(UpdateProduct);
    fixture.componentInstance.loadProduct(78);
    http.expectOne(url + '/78').flush(product);
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.title.value).toBe('Laptop');
    fixture.componentInstance.form.controls.price.setValue(-1);
    fixture.componentInstance.updateProduct();
    http.expectNone(req => req.method === 'PUT');
    fixture.componentInstance.form.patchValue({ title: 'Updated laptop', price: 120, stock: 3,
      thumbnail: 'https://example.com/new.png' });
    fixture.componentInstance.updateProduct();
    const request = http.expectOne(url + '/78');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.price).toBe(120);
    expect(request.request.body.images).toEqual(['https://example.com/new.png']);
    request.flush({ ...product, ...request.request.body });
    await fixture.whenStable();
    expect(fixture.componentInstance.product?.title).toBe('Updated laptop');
    expect(fixture.nativeElement.textContent).toContain('updated successfully');
    expect(fixture.nativeElement.querySelector('.updated-product').textContent).toContain('Updated laptop');
  });

  it('preserves edits and allows retry after an update error', async () => {
    const fixture = TestBed.createComponent(UpdateProduct);
    fixture.componentInstance.loadProduct(78);
    http.expectOne(url + '/78').flush(product);
    fixture.componentInstance.form.controls.title.setValue('Unsaved laptop');
    fixture.componentInstance.updateProduct();
    http.expectOne(url + '/78').flush('Error', { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(fixture.componentInstance.form.controls.title.value).toBe('Unsaved laptop');
    expect(fixture.componentInstance.saving).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
  });
});
