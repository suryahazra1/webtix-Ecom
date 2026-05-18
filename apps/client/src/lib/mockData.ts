// Mock data for products, orders, and categories
// Used in Phase 2 before real API integration

export const MOCK_CATEGORIES = [
  { id: '1', name: 'Men', slug: 'men', image: '/placeholder-category.jpg', count: 124 },
  { id: '2', name: 'Women', slug: 'women', image: '/placeholder-category.jpg', count: 235 },
  { id: '3', name: 'Kids', slug: 'kids', image: '/placeholder-category.jpg', count: 87 },
  { id: '4', name: 'Accessories', slug: 'accessories', image: '/placeholder-category.jpg', count: 63 },
  { id: '5', name: 'Summer Collection', slug: 'summer-collection', image: '/placeholder-category.jpg', count: 42 },
  { id: '6', name: 'Winter Collection', slug: 'winter-collection', image: '/placeholder-category.jpg', count: 38 },
];

export const MOCK_PRODUCTS = [
  {
    id: '1', name: 'Premium Linen Shirt', slug: 'premium-linen-shirt',
    price: 2499, salePrice: 1799, category: 'Men', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=500&fit=crop',
    rating: 4.5, reviewCount: 128, isFeatured: true, isNew: true,
  },
  {
    id: '2', name: 'Floral Wrap Dress', slug: 'floral-wrap-dress',
    price: 3299, salePrice: 2499, category: 'Women', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=500&fit=crop',
    rating: 4.8, reviewCount: 256, isFeatured: true, isNew: false,
  },
  {
    id: '3', name: 'Classic Denim Jacket', slug: 'classic-denim-jacket',
    price: 4999, salePrice: undefined, category: 'Men', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=500&fit=crop',
    rating: 4.7, reviewCount: 89, isFeatured: true, isNew: false,
  },
  {
    id: '4', name: 'Summer Sundress', slug: 'summer-sundress',
    price: 1999, salePrice: 1499, category: 'Women', image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=500&fit=crop',
    rating: 4.6, reviewCount: 342, isFeatured: false, isNew: true,
  },
  {
    id: '5', name: 'Kids Graphic Tee', slug: 'kids-graphic-tee',
    price: 799, salePrice: 599, category: 'Kids', image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=400&h=500&fit=crop',
    rating: 4.4, reviewCount: 67, isFeatured: false, isNew: true,
  },
  {
    id: '6', name: 'Leather Belt', slug: 'leather-belt',
    price: 1299, salePrice: undefined, category: 'Accessories', image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=400&h=500&fit=crop',
    rating: 4.3, reviewCount: 45, isFeatured: false, isNew: false,
  },
  {
    id: '7', name: 'Striped Polo Shirt', slug: 'striped-polo-shirt',
    price: 1599, salePrice: 1199, category: 'Men', image: 'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=400&h=500&fit=crop',
    rating: 4.5, reviewCount: 112, isFeatured: false, isNew: false,
  },
  {
    id: '8', name: 'Boho Maxi Skirt', slug: 'boho-maxi-skirt',
    price: 2199, salePrice: 1699, category: 'Women', image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=500&fit=crop',
    rating: 4.9, reviewCount: 201, isFeatured: false, isNew: true,
  },
];

export const MOCK_ORDERS = [
  {
    id: 'ORD-001', date: '2026-05-10', status: 'DELIVERED', total: 3598,
    items: [
      { name: 'Premium Linen Shirt', qty: 2, price: 1799, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=80&h=80&fit=crop' },
    ],
    timeline: [
      { label: 'Order Placed', date: '10 May 2026, 10:30 AM', done: true },
      { label: 'Processing', date: '10 May 2026, 2:00 PM', done: true },
      { label: 'Shipped', date: '11 May 2026, 9:00 AM', done: true },
      { label: 'Out for Delivery', date: '13 May 2026, 8:00 AM', done: true },
      { label: 'Delivered', date: '13 May 2026, 1:45 PM', done: true },
    ],
  },
  {
    id: 'ORD-002', date: '2026-05-15', status: 'SHIPPED', total: 4999,
    items: [
      { name: 'Classic Denim Jacket', qty: 1, price: 4999, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=80&h=80&fit=crop' },
    ],
    timeline: [
      { label: 'Order Placed', date: '15 May 2026, 3:15 PM', done: true },
      { label: 'Processing', date: '15 May 2026, 6:00 PM', done: true },
      { label: 'Shipped', date: '16 May 2026, 10:00 AM', done: true },
      { label: 'Out for Delivery', date: '', done: false },
      { label: 'Delivered', date: '', done: false },
    ],
  },
  {
    id: 'ORD-003', date: '2026-05-17', status: 'PROCESSING', total: 2499,
    items: [
      { name: 'Floral Wrap Dress', qty: 1, price: 2499, image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=80&h=80&fit=crop' },
    ],
    timeline: [
      { label: 'Order Placed', date: '17 May 2026, 11:00 AM', done: true },
      { label: 'Processing', date: '17 May 2026, 11:30 AM', done: true },
      { label: 'Shipped', date: '', done: false },
      { label: 'Out for Delivery', date: '', done: false },
      { label: 'Delivered', date: '', done: false },
    ],
  },
];
