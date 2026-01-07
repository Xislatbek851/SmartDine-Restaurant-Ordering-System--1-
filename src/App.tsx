import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CustomerMenu } from './components/CustomerMenu';
import { AdminDashboard } from './components/AdminDashboard';
import { StaffPanel } from './components/StaffPanel';
import { Login } from './components/Login';
import { useAuth } from './hooks/useAuth';

function App() {
  return (
    <Router>
      <Routes>
        {/* Customer routes - no auth required */}
        <Route path="/menu/:tableId" element={<CustomerMenu />} />
        
        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected admin routes */}
        <Route path="/admin/*" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        
        {/* Protected staff routes */}
        <Route path="/staff" element={<ProtectedRoute role="staff"><StaffPanel /></ProtectedRoute>} />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

function ProtectedRoute({ children, role }: { children: React.ReactNode; role: string }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }
  
  if (!user || user.role !== role) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
}

export default App;
