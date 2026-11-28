import { Component } from '@angular/core';

@Component({
  selector: 'app-product-list',
  standalone: false,
  styleUrl: './product-list.component.css',
  templateUrl: './product-list.component.html',
})
export class ProductList {
  products = [
    { id: 1, name: 'Laptop', price: 850, category: 'Electronics', isAvailable: true, discount: 15, image: 'https://png.pngtree.com/thumb_back/fw800/background/20240209/pngtree-laptop-with-empty-mockup-screen-on-a-wooden-table-image_15616270.jpg' },
    { id: 2, name: 'Smartphone', price: 450, category: 'Electronics', isAvailable: true, discount: 0, image: 'https://www.xiaomitoday.it/wp-content/uploads/2023/08/mercato-smartphone-in-calo.webp' },
    { id: 3, name: 'Headphones', price: 120, category: 'Accessories', isAvailable: false, discount: 10, image: 'https://m.media-amazon.com/images/I/61FvoVoi8KL._AC_SL1500_.jpg' },
    { id: 4, name: 'Smart Watch', price: 180, category: 'Accessories', isAvailable: true, discount: 20, image: 'https://th.bing.com/th/id/R.6cf8c4dc8bc1c2bba3b9e4c93d84fdcc?rik=ZSpQQn7WYqCXzA&pid=ImgRaw&r=0' },
    { id: 5, name: 'Tablet', price: 300, category: 'Electronics', isAvailable: false, discount: 5, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400' },
    { id: 6, name: 'Keyboard', price: 65, category: 'Accessories', isAvailable: true, discount: 0, image: 'https://img.freepik.com/premium-photo/closeup-mechanical-keyboard-with-customizable-rgb-backlighting_1327465-47276.jpg' },
    { id: 7, name: 'Gaming Mouse', price: 45, category: 'Accessories', isAvailable: true, discount: 10, image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400' },
    { id: 8, name: 'Monitor', price: 220, category: 'Electronics', isAvailable: false, discount: 0, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400' },
  ];

  orderStatus: string = 'Processing';

  selectedCategory: string = 'Electronics';

  buyNow(productName: string): void {
    alert('You bought ' + productName + '!');
  }
}
