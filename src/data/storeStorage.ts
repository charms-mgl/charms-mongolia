import { PRODUCTS } from './catalog';
import {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from '../types/shop';

export const PRODUCTS_STORAGE_KEY = 'charms_mongolia_products_v1';
export const CART_STORAGE_KEY = 'charms_mongolia_cart_v1';
export const ORDERS_STORAGE_KEY = 'charms_mongolia_orders_v1';

export function normalizeProduct(p: Product): Product {
  const rawPrice = Number(p.price);
  const price =
    Number.isFinite(rawPrice) && rawPrice >= 0 ? Math.round(rawPrice) : 0;
  const stockQuantity =
    typeof p.stockQuantity === 'number' && Number.isFinite(p.stockQuantity)
      ? Math.max(0, Math.floor(p.stockQuantity))
      : p.inStock
        ? 10
        : 0;
  return {
    ...p,
    price,
    stockQuantity,
    inStock: stockQuantity > 0,
  };
}

export function loadProducts(): Product[] {
  try {
    const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!saved) {
      return PRODUCTS.map(normalizeProduct);
    }
    const parsed = JSON.parse(saved) as Product[];
    return Array.isArray(parsed)
      ? parsed.map(normalizeProduct)
      : PRODUCTS.map(normalizeProduct);
  } catch {
    return PRODUCTS.map(normalizeProduct);
  }
}

export function saveProducts(products: Product[]): void {
  try {
    const normalized = products.map(normalizeProduct);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProductsToDefault(): Product[] {
  const normalized = PRODUCTS.map(normalizeProduct);
  saveProducts(normalized);
  return normalized;
}

export function loadOrders(): Order[] {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Order[]) : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchProductsFromServer(): Promise<Product[]> {
  const res = await fetch('/api/products', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Бүтээгдэхүүн татахад алдаа гарлаа.');
  }
  const data = (await res.json()) as { products?: Product[] };
  const normalized = Array.isArray(data.products)
    ? data.products.map(normalizeProduct)
    : loadProducts();
  saveProducts(normalized);
  return normalized;
}

export async function saveProductsToServer(
  products: Product[],
): Promise<Product[]> {
  const normalizedInput = products.map(normalizeProduct);
  saveProducts(normalizedInput);

  const res = await fetch('/api/products', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ products: normalizedInput }),
  });
  if (!res.ok) {
    throw new Error('Бүтээгдэхүүн хадгалахад алдаа гарлаа.');
  }
  const data = (await res.json()) as { products?: Product[] };
  const serverProducts = Array.isArray(data.products)
    ? data.products.map(normalizeProduct)
    : normalizedInput;
  saveProducts(serverProducts);
  return serverProducts;
}

export async function resetProductsOnServer(): Promise<Product[]> {
  const res = await fetch('/api/products/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Анхны жагсаалт сэргээхэд алдаа гарлаа.');
  }
  const data = (await res.json()) as { products?: Product[] };
  const serverProducts = Array.isArray(data.products)
    ? data.products.map(normalizeProduct)
    : resetProductsToDefault();
  saveProducts(serverProducts);
  return serverProducts;
}

export async function uploadProductImageToServer(
  dataUrl: string,
): Promise<string> {
  const res = await fetch('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl }),
  });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Зураг хадгалахад алдаа гарлаа.');
  }
  return data.url;
}

export async function fetchOrdersFromServer(): Promise<Order[]> {
  const res = await fetch('/api/orders', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Захиалга татахад алдаа гарлаа.');
  }
  const data = (await res.json()) as { orders?: Order[] };
  const orders = Array.isArray(data.orders) ? data.orders : [];
  saveOrders(orders);
  return orders;
}

export async function placeOrderOnServer(payload: {
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  paymentReceiptImage: string;
  items: { productId: string; variant: string; quantity: number }[];
}): Promise<{ order: Order; products: Product[] }> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as {
    order?: Order;
    products?: Product[];
    error?: string;
  };
  if (!res.ok || !data.order) {
    throw new Error(data.error || 'Захиалга илгээхэд алдаа гарлаа.');
  }
  const nextProducts = Array.isArray(data.products)
    ? data.products.map(normalizeProduct)
    : loadProducts();
  saveProducts(nextProducts);
  return { order: data.order, products: nextProducts };
}

export async function updateOrderStatusOnServer(
  orderId: string,
  status: OrderStatus,
): Promise<Order[]> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = (await res.json()) as { orders?: Order[]; error?: string };
  if (!res.ok || !Array.isArray(data.orders)) {
    throw new Error(data.error || 'Захиалгын төлөв шинэчлэхэд алдаа гарлаа.');
  }
  saveOrders(data.orders);
  return data.orders;
}

export function subscribeToStoreEvents(onSync: () => void): () => void {
  let eventSource: EventSource | null = null;
  try {
    eventSource = new EventSource('/api/events');
    const trigger = () => onSync();
    eventSource.addEventListener('products_updated', trigger);
    eventSource.addEventListener('orders_updated', trigger);
    eventSource.addEventListener('store_updated', trigger);
  } catch {
    // Ignore if EventSource unavailable
  }

  const handleFocus = () => onSync();
  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      onSync();
    }
  };

  window.addEventListener('focus', handleFocus);
  document.addEventListener('visibilitychange', handleVisibility);

  const pollTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      onSync();
    }
  }, 5000);

  return () => {
    if (eventSource) {
      eventSource.close();
    }
    window.removeEventListener('focus', handleFocus);
    document.removeEventListener('visibilitychange', handleVisibility);
    window.clearInterval(pollTimer);
  };
}
