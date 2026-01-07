import { Plus, Minus, Trash2 } from 'lucide-react';
import { CartItem, Language } from '../../types';
import { getLocalizedText } from '../../utils/translations';

interface CartItemCardProps {
  item: CartItem;
  language: Language;
  currency: string;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onUpdateNote: (productId: string, note: string) => void;
  onRemove: (productId: string) => void;
  noteLabel: string;
}

export function CartItemCard({
  item,
  language,
  currency,
  onUpdateQuantity,
  onUpdateNote,
  onRemove,
  noteLabel
}: CartItemCardProps) {
  const name = getLocalizedText(item, 'name', language);

  return (
    <div className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 transition-colors bg-white">
      <div className="flex gap-3 mb-3">
        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
          <img
            src={item.image}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0 pr-2">
              <h4 className="text-gray-900 truncate">{name}</h4>
              <p className="text-sm text-orange-600">
                {item.price.toLocaleString()} {currency}
              </p>
            </div>
            
            <button
              onClick={() => onRemove(item.id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
              aria-label="Remove item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onUpdateQuantity(item.id, -1)}
              className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            
            <span className="w-10 text-center font-medium">{item.quantity}</span>
            
            <button
              onClick={() => onUpdateQuantity(item.id, 1)}
              className="w-8 h-8 flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
            
            <div className="ml-auto">
              <span className="text-gray-900 font-medium">
                {(item.price * item.quantity).toLocaleString()} {currency}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <input
        type="text"
        placeholder={noteLabel}
        value={item.note}
        onChange={(e) => onUpdateNote(item.id, e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
      />
    </div>
  );
}
