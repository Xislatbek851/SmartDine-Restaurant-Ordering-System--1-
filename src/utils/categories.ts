import { Language } from '../types';

interface CategoryData {
  id: string;
  nameUz: string;
  nameEn: string;
  nameRu: string;
}

export const CATEGORIES: CategoryData[] = [
  { id: 'all', nameUz: 'Hammasi', nameEn: 'All', nameRu: 'Все' },
  { id: 'drinks', nameUz: 'Ichimliklar', nameEn: 'Drinks', nameRu: 'Напитки' },
  { id: 'fastfood', nameUz: 'Fast Food', nameEn: 'Fast Food', nameRu: 'Фаст-фуд' },
  { id: 'desserts', nameUz: 'Desertlar', nameEn: 'Desserts', nameRu: 'Десерты' },
  { id: 'main', nameUz: 'Asosiy taomlar', nameEn: 'Main Dishes', nameRu: 'Основные блюда' }
];

export function getCategoryName(categoryId: string, lang: Language): string {
  const category = CATEGORIES.find(c => c.id === categoryId);
  if (!category) return categoryId;
  
  const nameMap = {
    uz: category.nameUz,
    en: category.nameEn,
    ru: category.nameRu
  };
  
  return nameMap[lang];
}
