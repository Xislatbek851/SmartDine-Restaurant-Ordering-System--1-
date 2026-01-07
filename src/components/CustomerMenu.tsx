import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { UtensilsCrossed, Globe } from 'lucide-react';
import { Product, CartItem, Language } from '../types';
import { useTranslation } from '../utils/translations';
import { api } from '../utils/api';
import { CartButton } from './customer/CartButton';
import { CategoryFilter } from './customer/CategoryFilter';
import { ProductCard } from './customer/ProductCard';
import { CartSidebar } from './customer/CartSidebar';

export function CustomerMenu() {
  const { tableId } = useParams<{ tableId: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCart, setShowCart] = useState(false);
  const [language, setLanguage] = useState<Language>('uz');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const t = useTranslation(language);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  }

  function addToCart(product: Product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1, note: '' }]);
    }
  }

  function updateQuantity(productId: string, delta: number) {
    setCart(cart.map(item =>
      item.id === productId
        ? { ...item, quantity: Math.max(0, item.quantity + delta) }
        : item
    ).filter(item => item.quantity > 0));
  }

  function updateNote(productId: string, note: string) {
    setCart(cart.map(item =>
      item.id === productId ? { ...item, note } : item
    ));
  }

  async function placeOrder() {
    if (cart.length === 0) return;

    setIsPlacingOrder(true);
    try {
      await api.createOrder({
        tableId,
        items: cart.map(item => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          note: item.note
        })),
        total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
      });

      setOrderPlaced(true);
      setCart([]);
      
      setTimeout(() => {
        setOrderPlaced(false);
        setShowCart(false);
      }, 3000);
    } catch (error) {
      console.error('Failed to place order:', error);
      alert('Buyurtma berishda xatolik yuz berdi');
    } finally {
      setIsPlacingOrder(false);
    }
  }

  const filteredProducts = selectedCategory === 'all'
    ? products.filter(p => p.available)
    : products.filter(p => p.category === selectedCategory && p.available);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-orange-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50/30">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-20 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                <UtensilsCrossed className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-orange-600">SmartDine</h1>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  {t.table} <span className="font-medium text-orange-500">#{tableId}</span>
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Language Selector */}
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white appearance-none cursor-pointer hover:border-orange-300 transition-colors"
                >
                  <option value="uz">O'z</option>
                  <option value="en">En</option>
                  <option value="ru">Ru</option>
                </select>
              </div>

              {/* Cart Button */}
              <CartButton 
                itemCount={cart.length}
                onClick={() => setShowCart(true)}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Category Filter */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        language={language}
      />

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <UtensilsCrossed className="w-20 h-20 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 text-lg">{t.noProducts}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                language={language}
                onAddToCart={addToCart}
                currency={t.sum}
              />
            ))}
          </div>
        )}
      </main>

      {/* Cart Sidebar */}
      <CartSidebar
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        cart={cart}
        language={language}
        translations={t}
        onUpdateQuantity={updateQuantity}
        onUpdateNote={updateNote}
        onPlaceOrder={placeOrder}
        orderPlaced={orderPlaced}
        isPlacingOrder={isPlacingOrder}
      />
    </div>
  );
}
