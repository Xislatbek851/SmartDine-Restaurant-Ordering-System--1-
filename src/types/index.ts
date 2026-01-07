// Shared types
export interface Product {
  id: string;
  name: string;
  nameUz: string;
  nameEn: string;
  nameRu: string;
  description: string;
  descriptionUz: string;
  descriptionEn: string;
  descriptionRu: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  note: string;
}

export interface Order {
  id: string;
  tableId: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered';
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  note: string;
}

export type Language = 'uz' | 'en' | 'ru';

export interface Category {
  id: string;
  nameUz: string;
  nameEn: string;
  nameRu: string;
}
