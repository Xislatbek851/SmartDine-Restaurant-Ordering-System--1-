import { Language } from '../types';

export const translations = {
  uz: {
    table: 'Stol',
    menu: 'Menyu',
    cart: 'Savat',
    addToCart: 'Savatga qo\'shish',
    orderNow: 'Buyurtma berish',
    total: 'Jami',
    note: 'Izoh qo\'shish',
    orderSuccess: 'Buyurtma qabul qilindi!',
    orderSuccessDesc: 'Buyurtmangiz oshxonaga yuborildi',
    emptyCart: 'Savat bo\'sh',
    emptyCartDesc: 'Mahsulot tanlang va savatga qo\'shing',
    orderDetails: 'Buyurtma tafsilotlari',
    continueShopping: 'Xarid davom etish',
    close: 'Yopish',
    sum: 'so\'m',
    loading: 'Yuklanmoqda...',
    noProducts: 'Mahsulotlar topilmadi',
    search: 'Qidirish...',
    all: 'Hammasi'
  },
  en: {
    table: 'Table',
    menu: 'Menu',
    cart: 'Cart',
    addToCart: 'Add to Cart',
    orderNow: 'Place Order',
    total: 'Total',
    note: 'Add note',
    orderSuccess: 'Order placed successfully!',
    orderSuccessDesc: 'Your order has been sent to the kitchen',
    emptyCart: 'Cart is empty',
    emptyCartDesc: 'Select items and add to cart',
    orderDetails: 'Order Details',
    continueShopping: 'Continue Shopping',
    close: 'Close',
    sum: 'sum',
    loading: 'Loading...',
    noProducts: 'No products found',
    search: 'Search...',
    all: 'All'
  },
  ru: {
    table: 'Стол',
    menu: 'Меню',
    cart: 'Корзина',
    addToCart: 'В корзину',
    orderNow: 'Оформить заказ',
    total: 'Итого',
    note: 'Добавить примечание',
    orderSuccess: 'Заказ принят!',
    orderSuccessDesc: 'Ваш заказ отправлен на кухню',
    emptyCart: 'Корзина пуста',
    emptyCartDesc: 'Выберите товары и добавьте в корзину',
    orderDetails: 'Детали заказа',
    continueShopping: 'Продолжить покупки',
    close: 'Закрыть',
    sum: 'сум',
    loading: 'Загрузка...',
    noProducts: 'Товары не найдены',
    search: 'Поиск...',
    all: 'Все'
  }
};

export function useTranslation(lang: Language) {
  return translations[lang];
}

export function getLocalizedText(
  item: any,
  field: 'name' | 'description',
  lang: Language
): string {
  const fieldMap = {
    uz: field + 'Uz',
    en: field + 'En',
    ru: field + 'Ru'
  };
  
  return item[fieldMap[lang]] || item[field] || '';
}
