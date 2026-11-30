import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { productList } from '../products-data';

@Component({
  selector: 'app-product-details',
  standalone: false,
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails {

  product: any;

  constructor(private route: ActivatedRoute) {
    // 1. Read the id from the URL, for example /products/2 gives "2"
    // 2. Number() converts the text "2" into the number 2
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // 3. find() returns the first product whose id matches, or undefined
    this.product = productList.find(p => p.id === id);
  }

}
