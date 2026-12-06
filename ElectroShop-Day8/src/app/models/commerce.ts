import { Product } from './product';

export interface CartItem { product: Product; quantity: number; }
export interface Customer { name: string; email: string; phone: string; address: string; }
export interface OrderConfirmation {
  id: number;
  customer: Customer;
  items: CartItem[];
  total: number;
}
export interface CartResponse { id: number; }
export const electronicsCategories = ['laptops', 'smartphones', 'tablets', 'mobile-accessories'];
export function unitPrice(product: Product): number {
  const discount = Math.min(100, Math.max(0, product.discountPercentage || 0));
  return Math.round(product.price * (1 - discount / 100) * 100) / 100;
}
export function subtotal(item: CartItem): number {
  return Math.round(unitPrice(item.product) * 100) * item.quantity / 100;
}
export function orderTotal(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.round(subtotal(item) * 100), 0) / 100;
}
