import defaultProducts from './defaultProducts.json';
import {
  BrandName,
  CategoryId,
  CategoryShowcaseItem,
  Product,
  ProductType,
} from '../types/shop';

export const HERO_IMAGE =
  '/src/assets/images/hero_charms_jewelry_banner_1796203659189.jpg';

export const MIN_CATALOG_PRICE = 0;
export const MAX_CATALOG_PRICE = 320000;

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  all: 'Бүх ангилал',
  bracelets: 'Бугуйвч ба Чарм',
  necklaces: 'Хүзүүний зүүлт',
  'rings-earrings': 'Бөгж ба Ээмэг',
  'gift-sets': 'Бэлгийн багц',
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  charm: 'Чарм зүүлт',
  bracelet: 'Бугуйвч',
  necklace: 'Хүзүүний зүүлт',
  'ring-earring': 'Бөгж & Ээмэг',
  'gift-box': 'Бэлгийн багц',
};

export const ALL_BRANDS: BrandName[] = [
  'Charms Mongolia',
  'Silver Atelier',
  'Nomad Pearl',
  'Lumière Vermeil',
];

export const ALL_PRODUCT_TYPES: ProductType[] = [
  'charm',
  'bracelet',
  'necklace',
  'ring-earring',
  'gift-box',
];

export const CATEGORY_SHOWCASE: CategoryShowcaseItem[] = [
  {
    id: 'bracelets',
    label: 'БУГУЙВЧ БА ЧАРМ',
    subtitle: 'Мөнгөн гинж ба гар аргаар урласан чарм',
    image: '/src/assets/images/cat_charms_bracelets_1796203659442.jpg',
  },
  {
    id: 'necklaces',
    label: 'ХҮЗҮҮНИЙ ЗҮҮЛТ',
    subtitle: '18К алтадмал бүрэлттэй сахиус болон сувдан гинж',
    image: '/src/assets/images/cat_necklaces_pendants_1796203659299.jpg',
  },
  {
    id: 'rings-earrings',
    label: 'БӨГЖ БА ЭЭМЭГ',
    subtitle: 'Сувдан ээмэг, цагираг болон давхар бөгж',
    image: '/src/assets/images/cat_rings_earrings_1796203659368.jpg',
  },
  {
    id: 'gift-sets',
    label: 'БЭЛГИЙН БАГЦ',
    subtitle: 'Хилэн хайрцагтай тансаг иж бүрдэл',
    image: '/src/assets/images/cat_jewelry_gift_boxes_1796203660695.jpg',
  },
];

export const PRODUCTS: Product[] = defaultProducts as Product[];

export function formatMNT(amount: number): string {
  return `${amount.toLocaleString('en-US')}₮`;
}
