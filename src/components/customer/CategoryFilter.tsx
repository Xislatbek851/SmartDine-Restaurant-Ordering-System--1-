import { Language } from '../../types';
import { CATEGORIES } from '../../utils/categories';
import { getLocalizedText } from '../../utils/translations';

interface CategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  language: Language;
}

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  language
}: CategoryFilterProps) {
  return (
    <div className="bg-white border-b sticky top-[73px] z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-2 overflow-x-auto py-4 scrollbar-hide">
          {CATEGORIES.map(category => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => onSelectCategory(category.id)}
                className={`px-6 py-2.5 rounded-full whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-102'
                }`}
              >
                {getLocalizedText(category, 'name', language)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
