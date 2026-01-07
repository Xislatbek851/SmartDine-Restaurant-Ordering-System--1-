import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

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

export function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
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
    } finally {
      setLoading(false);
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

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  const statusConfig = {
    pending: { label: 'Yangi', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    preparing: { label: 'Tayyorlanmoqda', color: 'bg-blue-100 text-blue-800', icon: Clock },
    ready: { label: 'Tayyor', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    delivered: { label: 'Topshirildi', color: 'bg-gray-100 text-gray-800', icon: CheckCircle }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-gray-900">Buyurtmalar</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex gap-2 overflow-x-auto">
          {[
            { id: 'all', label: 'Hammasi' },
            { id: 'pending', label: 'Yangi' },
            { id: 'preparing', label: 'Tayyorlanmoqda' },
            { id: 'ready', label: 'Tayyor' },
            { id: 'delivered', label: 'Topshirildi' }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setFilterStatus(filter.id)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                filterStatus === filter.id
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500">Buyurtmalar topilmadi</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map(order => {
            const config = statusConfig[order.status];
            const StatusIcon = config.icon;

            return (
              <div key={order.id} className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-gray-900 mb-1">Buyurtma #{order.id.slice(0, 8)}</h3>
                    <p className="text-sm text-gray-600">Stol #{order.tableId}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleString('uz-UZ')}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full flex items-center gap-2 ${config.color}`}>
                    <StatusIcon className="w-4 h-4" />
                    <span className="text-sm">{config.label}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-start text-sm">
                      <div className="flex-1">
                        <span className="text-gray-900">{item.quantity}x {item.name}</span>
                        {item.note && (
                          <p className="text-xs text-gray-500 mt-1">Izoh: {item.note}</p>
                        )}
                      </div>
                      <span className="text-gray-600">{(item.price * item.quantity).toLocaleString()} so'm</span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Jami:</span>
                    <span className="text-orange-600">{order.total.toLocaleString()} so'm</span>
                  </div>
                </div>

                {order.status !== 'delivered' && (
                  <div className="flex gap-2">
                    {order.status === 'pending' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                        className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        Tayyorlashni boshlash
                      </button>
                    )}
                    {order.status === 'preparing' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'ready')}
                        className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors"
                      >
                        Tayyor
                      </button>
                    )}
                    {order.status === 'ready' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'delivered')}
                        className="flex-1 bg-gray-700 text-white py-2 rounded-lg hover:bg-gray-800 transition-colors"
                      >
                        Topshirildi
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
