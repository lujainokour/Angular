export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  brand?: string;
  rating: number;
  discountPercentage: number;
  stock: number;
  thumbnail: string;
  images?: string[];
  sku?: string;
  weight?: number;
  dimensions?: { width: number; height: number; depth: number };
  warrantyInformation?: string;
  shippingInformation?: string;
}
