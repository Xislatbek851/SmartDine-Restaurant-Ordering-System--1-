import { ShoppingCart, Check, X } from 'lucide-react';
import { CartItem, Language } from '../../types';
import { CartItemCard } from './CartItemCard';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  language: Language;
  translations: any;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onUpdateNote: (productId: string, note: string) => void;
  onPlaceOrder: () => void;
  orderPlaced: boolean;
  isPlacingOrder: boolean;
}

export function CartSidebar({
  isOpen,
  onClose,
  cart,
  language,
  translations: t,
  onUpdateQuantity,
  onUpdateNote,
  onPlaceOrder,
  orderPlaced,
  isPlacingOrder
}: CartSidebarProps) {
  if (!isOpen) return null;

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currency = t.sum;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <div
        className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl overflow-hidden flex flex-col animate-slide-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-6 h-6" />
              <h2 className="text-white">{t.cart}</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
              aria-label="Close cart"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          {cart.length > 0 && (
            <p className="text-orange-100 text-sm mt-2">
              {cart.length} ta mahsulot
            </p>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {orderPlaced ? (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4 animate-bounce">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-green-600 mb-2">{t.orderSuccess}</h3>
              <p className="text-gray-600">{t.orderSuccessDesc}</p>
              <button
                onClick={onClose}
                className="mt-6 px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
              >
                {t.close}
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingCart className="w-20 h-20 mx-auto mb-4 text-gray-300" />
              <h3 className="text-gray-500 mb-2">{t.emptyCart}</h3>
              <p className="text-gray-400 text-sm">{t.emptyCartDesc}</p>
              <button
                onClick={onClose}
                className="mt-6 px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
              >
                {t.continueShopping}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(item => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  language={language}
                  currency={currency}
                  onUpdateQuantity={onUpdateQuantity}
                  onUpdateNote={onUpdateNote}
                  onRemove={(id) => onUpdateQuantity(id, -item.quantity)}
                  noteLabel={t.note}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {!orderPlaced && cart.length > 0 && (
          <div className="p-6 border-t bg-gray-50">
            <div className="flex items-center justify-between mb-4 text-lg">
              <span className="text-gray-700">{t.total}:</span>
              <div className="text-right">
                <span className="text-orange-600 font-bold">
                  {totalAmount.toLocaleString()}
                </span>
                <span className="text-gray-500 ml-1">{currency}</span>
              </div>
            </div>
            <button
              onClick={onPlaceOrder}
              disabled={isPlacingOrder}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-4 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {isPlacingOrder ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Yuborilmoqda...
                </span>
              ) : (
                t.orderNow
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
