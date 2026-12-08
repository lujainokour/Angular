import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Products } from './products/products';
import { ProductDetails } from './product-details/product-details';
import { Offers } from './offers/offers';
import { Cart } from './cart/cart';
import { Checkout } from './checkout/checkout';
import { OrderConfirmationPage } from './order-confirmation/order-confirmation';

import { ProductManagement } from './product-management/product-management';
import { UpdateProduct } from './update-product/update-product';

@NgModule({
  declarations: [ProductManagement, UpdateProduct, App, Products, ProductDetails, Offers, Cart, Checkout, OrderConfirmationPage],
  imports: [BrowserModule, AppRoutingModule, ReactiveFormsModule],
  providers: [provideBrowserGlobalErrorListeners(), provideClientHydration(), provideHttpClient()],
  bootstrap: [App],
})
export class AppModule {}
