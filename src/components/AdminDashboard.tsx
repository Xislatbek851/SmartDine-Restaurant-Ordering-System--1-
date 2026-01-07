import { ProductsManagement } from './admin/ProductsManagement';
import { CategoriesManagement } from './admin/CategoriesManagement';
import { QRCodesManagement } from './admin/QRCodesManagement';
import { OrdersManagement } from './admin/OrdersManagement';
import { Statistics } from './admin/Statistics';
import { UsersManagement } from './admin/UsersManagement';
import { DashboardOverview } from './admin/DashboardOverview';
import { BarChart3, LayoutDashboard, Package, QrCode, ShoppingBag, Users } from 'lucide-react';

export function AdminDashboard() {
  const location = useLocatio();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Asosiy' },
    { path: '/admin/products', icon: Package, label: 'Mahsulotlar' },
    { path: '/admin/categories', icon: Package, label: 'Kategoriyalar' },
    { path: '/admin/qrcodes', icon: QrCode, label: 'QR Kodlar' },
    { path: '/admin/orders', icon: ShoppingBag, label: 'Buyurtmalar' },
    { path: '/admin/statistics', icon: BarChart3, label: 'Statistika' },
    { path: '/admin/users', icon: Users, label: 'Foydalanuvchilar' }
  ];

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3 mb-2">
            <UtensilsCrossed className="w-8 h-8 text-orange-500" />
            <div>
              <h1 className="text-orange-600">SmartDine</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t bg-white">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <span className="text-orange-600">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Chiqish</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="products" element={<ProductsManagement />} />
            <Route path="categories" element={<CategoriesManagement />} />
            <Route path="qrcodes" element={<QRCodesManagement />} />
            <Route path="orders" element={<OrdersManagement />} />
            <Route path="statistics" element={<Statistics />} />
            <Route path="users" element={<UsersManagement />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}