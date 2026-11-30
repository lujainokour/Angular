import { Component, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-categories',
  standalone: false,
  styleUrl: './categories.css',
  templateUrl: './categories.html',
})
export class Categories implements OnInit {

  // signal() makes the page update when the value changes
  loading = signal(true);
  categories = signal<string[]>([]);

  // ngOnInit runs once when the component starts
  ngOnInit(): void {
    // setTimeout waits 1 second to pretend we are loading data
    setTimeout(() => {
      this.categories.set(['Computers', 'Mobiles', 'Accessories']);
      this.loading.set(false);
    }, 1000);
  }

}
