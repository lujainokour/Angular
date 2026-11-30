// One shared list of products.
// The Products page and the Product Details page both use this same array.
export const productList = [
  {
    id: 1,
    name: 'Laptop',
    price: 750,
    category: 'Computers',
    isAvailable: true,
    discount: 10,
    image: 'images/laptop.jpg'
  },
  {
    id: 2,
    name: 'Phone',
    price: 450,
    category: 'Mobiles',
    isAvailable: true,
    discount: 5,
    image: 'images/phone.webp'
  },
  {
    id: 3,
    name: 'Headphones',
    price: 80,
    category: 'Accessories',
    isAvailable: false,
    discount: 0,
    image: 'images/headphones.jpg'
  }
];
