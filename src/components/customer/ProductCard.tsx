import { Plus } from 'lucide-react';
import { Product, Language } from '../../types';
import { getLocalizedText } from '../../utils/translations';

interface ProductCardProps {
  product: Product;
  language: Language;
  onAddToCart: (product: Product) => void;
  currency: string;
}

export function ProductCard({
  product,
  language,
  onAddToCart,
  currency
}: ProductCardProps) {
  const name = getLocalizedText(product, 'name', language);
  const description = getLocalizedText(product, 'description', language);

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
      <div className="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden relative">
        <img
          src={product.image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      
      <div className="p-5">
        <h3 className="text-gray-900 mb-2 line-clamp-1">{name}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[2.5rem]">
          {description}
        </p>
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-orange-600 text-xl">{product.price.toLocaleString()}</span>
            <span className="text-gray-500 text-sm ml-1">{currency}</span>
          </div>
          
          <button
            onClick={() => onAddToCart(product)}
            className="bg-orange-500 text-white px-5 py-2.5 rounded-xl hover:bg-orange-600 transition-all flex items-center gap-2 hover:gap-3 shadow-md hover:shadow-lg group/btn"
            aria-label={`Add ${name} to cart`}
          >
            <Plus className="w-5 h-5 group-hover/btn:rotate-90 transition-transform" />
            <span className="hidden sm:inline">+</span>
          </button>
        </div>
      </div>
    </div>
  );
}
