import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f`;

interface FetchOptions extends RequestInit {
  requireAuth?: boolean;
  accessToken?: string;
}

async function fetchAPI(endpoint: string, options: FetchOptions = {}) {
  const { requireAuth, accessToken, ...fetchOptions } = options;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${requireAuth && accessToken ? accessToken : publicAnonKey}`,
    ...fetchOptions.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...fetchOptions,
    headers
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `API error: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Products
  getProducts: () => fetchAPI('/products'),
  
  createProduct: (data: any) => fetchAPI('/products', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  updateProduct: (id: string, data: any) => fetchAPI(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  
  deleteProduct: (id: string) => fetchAPI(`/products/${id}`, {
    method: 'DELETE'
  }),
  
  // Categories
  getCategories: () => fetchAPI('/categories'),
  
  createCategory: (data: any) => fetchAPI('/categories', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  updateCategory: (id: string, data: any) => fetchAPI(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  
  deleteCategory: (id: string) => fetchAPI(`/categories/${id}`, {
    method: 'DELETE'
  }),
  
  // Image upload
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: formData
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to upload image');
    }
    
    return response.json();
  },
  
  // Orders
  createOrder: (data: any) => fetchAPI('/orders', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  getOrders: () => fetchAPI('/orders'),
  
  updateOrderStatus: (orderId: string, status: string) => 
    fetchAPI(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }),
  
  // Tables
  getTables: () => fetchAPI('/tables'),
  
  // Stats
  getStats: () => fetchAPI('/stats'),
  
  getStatistics: (range: string) => fetchAPI(`/statistics?range=${range}`)
};