import { useState, useEffect } from 'react';
import { ShoppingBag, DollarSign, Package, Clock } from 'lucide-react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

export function DashboardOverview() {
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    activeProducts: 0,
    pendingOrders: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/stats`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  }

  const cards = [
    {
      title: 'Bugungi buyurtmalar',
      value: stats.todayOrders,
      icon: ShoppingBag,
      color: 'bg-blue-500'
    },
    {
      title: 'Bugungi tushum',
      value: `${stats.todayRevenue.toLocaleString()} so'm`,
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      title: 'Faol mahsulotlar',
      value: stats.activeProducts,
      icon: Package,
      color: 'bg-purple-500'
    },
    {
      title: 'Kutilayotgan buyurtmalar',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'bg-orange-500'
    }
  ];

  return (
    <div>
      <h1 className="text-gray-900 mb-8">Boshqaruv paneli</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-gray-900 mb-1">{card.value}</h3>
              <p className="text-sm text-gray-600">{card.title}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-gray-900 mb-4">Xush kelibsiz!</h2>
        <p className="text-gray-600">
          SmartDine admin paneliga xush kelibsiz. Bu yerda siz mahsulotlarni boshqarishingiz,
          buyurtmalarni kuzatishingiz, statistikani ko'rishingiz va tizimni to'liq nazorat qilishingiz mumkin.
        </p>
      </div>
    </div>
  );
}
