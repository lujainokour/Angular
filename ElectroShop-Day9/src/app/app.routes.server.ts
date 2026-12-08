import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'products/:id', renderMode: RenderMode.Server },
  { path: 'cart', renderMode: RenderMode.Client },
  { path: 'checkout', renderMode: RenderMode.Client },
  { path: 'order-confirmation', renderMode: RenderMode.Client },
  { path: 'product-management', renderMode: RenderMode.Client },
  { path: 'product-management/:id/edit', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
