import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Products } from './products/products';
import { ProductDetails } from './product-details/product-details';
import { Offers } from './offers/offers';
import { Cart } from './cart/cart';
import { Checkout } from './checkout/checkout';
import { OrderConfirmationPage } from './order-confirmation/order-confirmation';

import { ProductManagement } from './product-management/product-management';
import { UpdateProduct } from './update-product/update-product';

export const routes: Routes = [
  { path: '', component: Products, pathMatch: 'full', title: 'Electronics Products' },
  { path: 'products/:id', component: ProductDetails, title: 'Product Details' },
  { path: 'offers', component: Offers, title: 'Special Offers' },
  { path: 'cart', component: Cart, title: 'Shopping Cart' },
  { path: 'checkout', component: Checkout, title: 'Checkout' },
  { path: 'order-confirmation', component: OrderConfirmationPage, title: 'Order Confirmation' },
  { path: 'product-management', component: ProductManagement, title: 'Product Management | ElectroShop' },
  { path: 'product-management/:id/edit', component: UpdateProduct, title: 'Update Product | ElectroShop' },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
