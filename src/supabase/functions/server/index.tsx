import { Hono } from 'npm:hono@4';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Initialize storage buckets
async function initializeStorage() {
  const bucketName = 'make-d04ed98f-images';
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
  
  if (!bucketExists) {
    await supabase.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 5242880 // 5MB
    });
    console.log(`Created storage bucket: ${bucketName}`);
  }
}

// Initialize on startup
initializeStorage().catch(console.error);

// Image upload endpoint
app.post('/make-server-d04ed98f/upload', async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Only images allowed.' }, 400);
    }

    // Validate file size (5MB)
    if (file.size > 5242880) {
      return c.json({ error: 'File size must be less than 5MB' }, 400);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const bucketName = 'make-d04ed98f-images';

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      return c.json({ error: 'Failed to upload file' }, 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return c.json({ url: publicUrl });
  } catch (error) {
    console.error('Error uploading file:', error);
    return c.json({ error: 'Failed to upload file' }, 500);
  }
});

// Categories endpoints
app.get('/make-server-d04ed98f/categories', async (c) => {
  try {
    const categories = await kv.getByPrefix('category:');
    return c.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return c.json({ error: 'Failed to fetch categories' }, 500);
  }
});

app.post('/make-server-d04ed98f/categories', async (c) => {
  try {
    const body = await c.req.json();
    const id = body.id || crypto.randomUUID();
    const category = {
      id,
      nameUz: body.nameUz,
      nameEn: body.nameEn,
      nameRu: body.nameRu,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`category:${id}`, category);
    return c.json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    return c.json({ error: 'Failed to create category' }, 500);
  }
});

app.put('/make-server-d04ed98f/categories/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const existing = await kv.get(`category:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Category not found' }, 404);
    }
    
    const updated = {
      ...existing,
      nameUz: body.nameUz,
      nameEn: body.nameEn,
      nameRu: body.nameRu
    };
    
    await kv.set(`category:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error('Error updating category:', error);
    return c.json({ error: 'Failed to update category' }, 500);
  }
});

app.delete('/make-server-d04ed98f/categories/:id', async (c) => {
  try {
    const id = c.req.param('id');
    
    // Check if category is used by any products
    const products = await kv.getByPrefix('product:');
    const usedInProducts = products.some(p => p.category === id);
    
    if (usedInProducts) {
      return c.json({ error: 'Cannot delete category that is used by products' }, 400);
    }
    
    await kv.del(`category:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return c.json({ error: 'Failed to delete category' }, 500);
  }
});

// Products endpoints
app.get('/make-server-d04ed98f/products', async (c) => {
  try {
    const products = await kv.getByPrefix('product:');
    return c.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return c.json({ error: 'Failed to fetch products' }, 500);
  }
});

app.post('/make-server-d04ed98f/products', async (c) => {
  try {
    const body = await c.req.json();
    const id = crypto.randomUUID();
    const product = {
      id,
      ...body,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`product:${id}`, product);
    return c.json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    return c.json({ error: 'Failed to create product' }, 500);
  }
});

app.put('/make-server-d04ed98f/products/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const existing = await kv.get(`product:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    const updated = { ...existing, ...body };
    await kv.set(`product:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error('Error updating product:', error);
    return c.json({ error: 'Failed to update product' }, 500);
  }
});

app.delete('/make-server-d04ed98f/products/:id', async (c) => {
  try {
    const id = c.req.param('id');
    await kv.del(`product:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return c.json({ error: 'Failed to delete product' }, 500);
  }
});

// Tables endpoints
app.get('/make-server-d04ed98f/tables', async (c) => {
  try {
    const tables = await kv.getByPrefix('table:');
    return c.json(tables);
  } catch (error) {
    console.error('Error fetching tables:', error);
    return c.json({ error: 'Failed to fetch tables' }, 500);
  }
});

app.post('/make-server-d04ed98f/tables', async (c) => {
  try {
    const body = await c.req.json();
    const id = crypto.randomUUID();
    const table = {
      id,
      ...body,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`table:${id}`, table);
    return c.json(table);
  } catch (error) {
    console.error('Error creating table:', error);
    return c.json({ error: 'Failed to create table' }, 500);
  }
});

app.delete('/make-server-d04ed98f/tables/:id', async (c) => {
  try {
    const id = c.req.param('id');
    await kv.del(`table:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting table:', error);
    return c.json({ error: 'Failed to delete table' }, 500);
  }
});

// Orders endpoints
app.get('/make-server-d04ed98f/orders', async (c) => {
  try {
    const orders = await kv.getByPrefix('order:');
    // Sort by createdAt descending
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return c.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return c.json({ error: 'Failed to fetch orders' }, 500);
  }
});

app.post('/make-server-d04ed98f/orders', async (c) => {
  try {
    const body = await c.req.json();
    const id = crypto.randomUUID();
    const order = {
      id,
      ...body,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`order:${id}`, order);
    return c.json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    return c.json({ error: 'Failed to create order' }, 500);
  }
});

app.put('/make-server-d04ed98f/orders/:id/status', async (c) => {
  try {
    const id = c.req.param('id');
    const { status } = await c.req.json();
    const existing = await kv.get(`order:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Order not found' }, 404);
    }
    
    const updated = { ...existing, status, updatedAt: new Date().toISOString() };
    await kv.set(`order:${id}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error('Error updating order status:', error);
    return c.json({ error: 'Failed to update order status' }, 500);
  }
});

// Statistics endpoint
app.get('/make-server-d04ed98f/statistics', async (c) => {
  try {
    const range = c.req.query('range') || 'week';
    const orders = await kv.getByPrefix('order:');
    const products = await kv.getByPrefix('product:');
    
    // Calculate date range
    const now = new Date();
    const rangeMs = range === 'week' ? 7 * 24 * 60 * 60 * 1000 
                  : range === 'month' ? 30 * 24 * 60 * 60 * 1000
                  : 365 * 24 * 60 * 60 * 1000;
    const startDate = new Date(now.getTime() - rangeMs);
    
    // Filter orders by date range
    const filteredOrders = orders.filter(o => 
      new Date(o.createdAt) >= startDate
    );
    
    // Calculate total revenue
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = filteredOrders.length;
    
    // Calculate top products
    const productStats: Record<string, { name: string; count: number; revenue: number }> = {};
    filteredOrders.forEach(order => {
      order.items.forEach((item: any) => {
        if (!productStats[item.productId]) {
          productStats[item.productId] = {
            name: item.name,
            count: 0,
            revenue: 0
          };
        }
        productStats[item.productId].count += item.quantity;
        productStats[item.productId].revenue += item.price * item.quantity;
      });
    });
    
    const topProducts = Object.values(productStats)
      .sort((a, b) => b.count - a.count);
    
    // Calculate revenue by day
    const revenueByDay: Record<string, number> = {};
    filteredOrders.forEach(order => {
      const date = new Date(order.createdAt).toLocaleDateString('uz-UZ');
      revenueByDay[date] = (revenueByDay[date] || 0) + order.total;
    });
    
    const revenueByDayArray = Object.entries(revenueByDay)
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Calculate orders by category
    const categoryStats: Record<string, number> = {};
    filteredOrders.forEach(order => {
      order.items.forEach((item: any) => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          const category = product.category || 'other';
          categoryStats[category] = (categoryStats[category] || 0) + item.quantity;
        }
      });
    });
    
    const ordersByCategory = Object.entries(categoryStats)
      .map(([category, count]) => ({ category, count }));
    
    return c.json({
      totalRevenue,
      totalOrders,
      topProducts,
      revenueByDay: revenueByDayArray,
      ordersByCategory
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return c.json({ error: 'Failed to fetch statistics' }, 500);
  }
});

// Stats endpoint for dashboard
app.get('/make-server-d04ed98f/stats', async (c) => {
  try {
    const orders = await kv.getByPrefix('order:');
    const products = await kv.getByPrefix('product:');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayOrders = orders.filter(o => 
      new Date(o.createdAt) >= today
    );
    
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const activeProducts = products.filter(p => p.available).length;
    const pendingOrders = orders.filter(o => 
      o.status === 'pending' || o.status === 'preparing'
    ).length;
    
    return c.json({
      todayOrders: todayOrders.length,
      todayRevenue,
      activeProducts,
      pendingOrders
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return c.json({ error: 'Failed to fetch stats' }, 500);
  }
});

// User signup endpoint
app.post('/make-server-d04ed98f/signup', async (c) => {
  try {
    const { name, email, password, role } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });
    
    if (error) {
      console.error('Error creating user:', error);
      return c.text(error.message, 400);
    }
    
    // Store user info in KV for listing
    const user = {
      id: data.user.id,
      email,
      name,
      role,
      createdAt: new Date().toISOString()
    };
    await kv.set(`user:${data.user.id}`, user);
    
    return c.json(user);
  } catch (error) {
    console.error('Error in signup:', error);
    return c.text('Failed to create user', 500);
  }
});

// Users endpoint
app.get('/make-server-d04ed98f/users', async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    return c.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

app.delete('/make-server-d04ed98f/users/:id', async (c) => {
  try {
    const id = c.req.param('id');
    
    // Delete from Supabase Auth
    const { error } = await supabase.auth.admin.deleteUser(id);
    if (error) {
      console.error('Error deleting user from auth:', error);
    }
    
    // Delete from KV
    await kv.del(`user:${id}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// Seed initial data
app.post('/make-server-d04ed98f/seed', async (c) => {
  try {
    // Check if data already exists
    const existingProducts = await kv.getByPrefix('product:');
    if (existingProducts.length > 0) {
      return c.json({ message: 'Data already exists' });
    }
    
    // Sample products
    const products = [
      {
        id: crypto.randomUUID(),
        name: 'Coca-Cola',
        nameUz: 'Coca-Cola',
        nameEn: 'Coca-Cola',
        nameRu: 'Coca-Cola',
        description: 'Sovuq gazlangan ichimlik',
        descriptionUz: 'Sovuq gazlangan ichimlik',
        descriptionEn: 'Cold carbonated drink',
        descriptionRu: 'Холодный газированный напиток',
        price: 10000,
        category: 'drinks',
        image: 'https://images.unsplash.com/photo-1574706226623-e5cc0da928c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xhJTIwZHJpbmslMjBnbGFzc3xlbnwxfHx8fDE3Njc2MDc0NTB8MA&ixlib=rb-4.1.0&q=80&w=1080',
        available: true,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: 'Cheeseburger',
        nameUz: 'Chizburger',
        nameEn: 'Cheeseburger',
        nameRu: 'Чизбургер',
        description: 'Go\'sht va pishloqli burger',
        descriptionUz: 'Go\'sht va pishloqli burger',
        descriptionEn: 'Beef burger with cheese',
        descriptionRu: 'Мясной бургер с сыром',
        price: 35000,
        category: 'fastfood',
        image: 'https://images.unsplash.com/photo-1688246780164-00c01647e78c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXJnZXIlMjBmb29kfGVufDF8fHx8MTc2NzUzMzgyOHww&ixlib=rb-4.1.0&q=80&w=1080',
        available: true,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: 'Shokoladli tort',
        nameUz: 'Shokoladli tort',
        nameEn: 'Chocolate Cake',
        nameRu: 'Шоколадный торт',
        description: 'Mazali shokoladli desert',
        descriptionUz: 'Mazali shokoladli desert',
        descriptionEn: 'Delicious chocolate dessert',
        descriptionRu: 'Вкусный шоколадный десерт',
        price: 25000,
        category: 'desserts',
        image: 'https://images.unsplash.com/photo-1607257882338-70f7dd2ae344?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaG9jb2xhdGUlMjBjYWtlJTIwZGVzc2VydHxlbnwxfHx8fDE3Njc1MTM1MTZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        available: true,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: 'Osh',
        nameUz: 'Osh',
        nameEn: 'Plov',
        nameRu: 'Плов',
        description: 'Milliy taom',
        descriptionUz: 'O\'zbek milliy taomi',
        descriptionEn: 'Uzbek national dish',
        descriptionRu: 'Узбекское национальное блюдо',
        price: 40000,
        category: 'main',
        image: 'https://images.unsplash.com/photo-1505216980056-a7b7b1c6e000?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1emJlayUyMHBsb3YlMjByaWNlfGVufDF8fHx8MTc2NzYwNzM2N3ww&ixlib=rb-4.1.0&q=80&w=1080',
        available: true,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: 'Free',
        nameUz: 'Free kartoshka',
        nameEn: 'French Fries',
        nameRu: 'Картофель фри',
        description: 'Qovurilgan kartoshka',
        descriptionUz: 'Xushmazali qovurilgan kartoshka',
        descriptionEn: 'Crispy fried potatoes',
        descriptionRu: 'Хрустящий жареный картофель',
        price: 15000,
        category: 'fastfood',
        image: 'https://images.unsplash.com/photo-1647490029508-eb014efb3805?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVuY2glMjBmcmllcyUyMHBvdGF0b3xlbnwxfHx8fDE3Njc2MDc0NTF8MA&ixlib=rb-4.1.0&q=80&w=1080',
        available: true,
        createdAt: new Date().toISOString()
      },
      {
        id: crypto.randomUUID(),
        name: 'Muzqaymoq',
        nameUz: 'Muzqaymoq',
        nameEn: 'Ice Cream',
        nameRu: 'Мороженое',
        description: 'Sovuq desert',
        descriptionUz: 'Turli xil ta\'mli muzqaymoq',
        descriptionEn: 'Various flavored ice cream',
        descriptionRu: 'Мороженое с различными вкусами',
        price: 18000,
        category: 'desserts',
        image: 'https://images.unsplash.com/photo-1673551494246-0ea345ddbf86?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpY2UlMjBjcmVhbSUyMGRlc3NlcnR8ZW58MXx8fHwxNzY3NTY3MTM1fDA&ixlib=rb-4.1.0&q=80&w=1080',
        available: true,
        createdAt: new Date().toISOString()
      }
    ];
    
    for (const product of products) {
      await kv.set(`product:${product.id}`, product);
    }
    
    // Create default categories
    const categories = [
      {
        id: 'drinks',
        nameUz: 'Ichimliklar',
        nameEn: 'Drinks',
        nameRu: 'Напитки',
        createdAt: new Date().toISOString()
      },
      {
        id: 'fastfood',
        nameUz: 'Fast Food',
        nameEn: 'Fast Food',
        nameRu: 'Фаст-фуд',
        createdAt: new Date().toISOString()
      },
      {
        id: 'desserts',
        nameUz: 'Desertlar',
        nameEn: 'Desserts',
        nameRu: 'Десерты',
        createdAt: new Date().toISOString()
      },
      {
        id: 'main',
        nameUz: 'Asosiy taomlar',
        nameEn: 'Main Dishes',
        nameRu: 'Основные блюда',
        createdAt: new Date().toISOString()
      }
    ];
    
    for (const category of categories) {
      await kv.set(`category:${category.id}`, category);
    }
    
    // Create demo users
    const adminUser = await supabase.auth.admin.createUser({
      email: 'admin@smartdine.uz',
      password: 'admin123',
      user_metadata: { name: 'Admin', role: 'admin' },
      email_confirm: true
    });
    
    if (adminUser.data) {
      await kv.set(`user:${adminUser.data.user.id}`, {
        id: adminUser.data.user.id,
        email: 'admin@smartdine.uz',
        name: 'Admin',
        role: 'admin',
        createdAt: new Date().toISOString()
      });
    }
    
    const staffUser = await supabase.auth.admin.createUser({
      email: 'staff@smartdine.uz',
      password: 'staff123',
      user_metadata: { name: 'Xodim', role: 'staff' },
      email_confirm: true
    });
    
    if (staffUser.data) {
      await kv.set(`user:${staffUser.data.user.id}`, {
        id: staffUser.data.user.id,
        email: 'staff@smartdine.uz',
        name: 'Xodim',
        role: 'staff',
        createdAt: new Date().toISOString()
      });
    }
    
    // Create sample tables
    const tables = [
      { number: '1' },
      { number: '2' },
      { number: '3' },
      { number: '4' }
    ];
    
    // Note: QR codes will be generated on frontend when tables are created
    
    return c.json({ 
      message: 'Initial data seeded successfully',
      productsCount: products.length,
      usersCreated: 2
    });
  } catch (error) {
    console.error('Error seeding data:', error);
    return c.json({ error: 'Failed to seed data' }, 500);
  }
});

Deno.serve(app.fetch);