import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Clock, CheckCircle, Package, LogOut, UtensilsCrossed } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Order {
  id: string;
  tableId: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    note: string;
  }>;
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered';
  createdAt: string;
}

export function StaffPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  async function fetchOrders() {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/orders`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  }

  async function updateOrderStatus(orderId: string, status: string) {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/orders/${orderId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({ status })
        }
      );

      if (response.ok) {
        fetchOrders();
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const filteredOrders = filterStatus === 'all'
    ? orders.filter(o => o.status !== 'delivered')
    : orders.filter(o => o.status === filterStatus);

  const statusConfig = {
    pending: { label: 'Yangi', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    preparing: { label: 'Tayyorlanmoqda', color: 'bg-blue-100 text-blue-800', icon: Clock },
    ready: { label: 'Tayyor', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    delivered: { label: 'Topshirildi', color: 'bg-gray-100 text-gray-800', icon: CheckCircle }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UtensilsCrossed className="w-6 h-6 text-orange-500" />
              <div>
                <h1 className="text-orange-600">SmartDine</h1>
                <p className="text-xs text-gray-500">Xodim paneli</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 text-sm">{user?.name?.[0]?.toUpperCase()}</span>
                </div>
                <span className="text-sm text-gray-700">{user?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="text-red-600 hover:text-red-700 flex items-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm">Chiqish</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex gap-2 overflow-x-auto">
            {[
              { id: 'pending', label: 'Yangi', count: orders.filter(o => o.status === 'pending').length },
              { id: 'preparing', label: 'Tayyorlanmoqda', count: orders.filter(o => o.status === 'preparing').length },
              { id: 'ready', label: 'Tayyor', count: orders.filter(o => o.status === 'ready').length }
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setFilterStatus(filter.id)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors flex items-center gap-2 ${
                  filterStatus === filter.id
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter.label}
                {filter.count > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    filterStatus === filter.id ? 'bg-white text-orange-500' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {filter.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Orders */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">Buyurtmalar topilmadi</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map(order => {
              const config = statusConfig[order.status];
              const StatusIcon = config.icon;

              return (
                <div key={order.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-gray-900 mb-1">Stol #{order.tableId}</h3>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleTimeString('uz-UZ', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-full flex items-center gap-2 ${config.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span className="text-xs">{config.label}</span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.items.map((item, index) => (
                      <div key={index} className="text-sm">
                        <div className="flex justify-between items-start">
                          <span className="text-gray-900">{item.quantity}x {item.name}</span>
                        </div>
                        {item.note && (
                          <p className="text-xs text-orange-600 mt-1 bg-orange-50 px-2 py-1 rounded">
                            ⚠️ {item.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-700">Jami:</span>
                      <span className="text-orange-600">{order.total.toLocaleString()} so'm</span>
                    </div>
                  </div>

                  {order.status === 'pending' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Tayyorlashni boshlash
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                      className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Tayyor
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'delivered')}
                      className="w-full bg-gray-700 text-white py-2 rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      Topshirildi
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
