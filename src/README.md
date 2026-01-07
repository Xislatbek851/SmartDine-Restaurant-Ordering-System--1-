# 🍽️ SmartDine - Raqamli Restoran Buyurtma Tizimi

SmartDine - bu zamonaviy restoranlar uchun mo'ljallangan to'liq raqamli platforma bo'lib, QR kod orqali menyuni ko'rish, buyurtma berish va boshqarish imkoniyatlarini taqdim etadi.

## ✨ Xususiyatlar

### 🎨 Zamonaviy UI/UX
- 📱 To'liq responsive dizayn (mobil, planshet, desktop)
- 🎭 Smooth animatsiyalar va transitions
- 🌈 Gradient ranglar va modern kartalar
- ⚡ Tezkor yuklash va optimallashtirilgan
- 💫 Interaktiv hover effektlar

### 👤 Mijoz interfeysi
- ✅ QR kod orqali menyuga kirish (stol-ga bog'liq)
- ✅ Toifalar bo'yicha mahsulotlarni ko'rish
- ✅ Real vaqt savatcha boshqaruvi
- ✅ Har bir mahsulotga izoh qo'shish
- ✅ 3 tillilik: O'zbek, Ingliz, Rus
- ✅ Real vaqt rejimida buyurtma berish
- ✅ Buyurtma tasdiqlanishi animatsiyasi

### 🧑‍💼 Admin Paneli
- ✅ Mahsulotlarni qo'shish/tahrirlash/o'chirish
- ✅ Ko'p tillilik uchun tarjimalar
- ✅ Kategoriyalar bo'yicha boshqarish
- ✅ **Kategoriyalarni dinamik boshqarish (CRUD)**
- ✅ **Rasm yuklash funksiyasi (Supabase Storage)**
- ✅ QR kodlar yaratish va yuklab olish
- ✅ Buyurtmalarni real vaqtda kuzatish
- ✅ Statistika va grafik hisobotlar
- ✅ Foydalanuvchilarni boshqarish

### 👨‍🍳 Xodimlar Paneli
- ✅ Real vaqtda buyurtmalarni ko'rish
- ✅ Status yangilash (Yangi → Tayyorlanmoqda → Tayyor → Topshirildi)
- ✅ Buyurtma tafsilotlarini ko'rish
- ✅ Auto-refresh (har 3 soniyada)

## 🏗️ Arxitektura

### Clean Code Prinsiplari
- **DRY (Don't Repeat Yourself)**: Reusable komponentlar va utility funksiyalar
- **KISS (Keep It Simple, Stupid)**: Sodda va tushunarli kod strukturasi
- **Separation of Concerns**: Mantiqiy jihatdan ajratilgan komponentlar
- **Type Safety**: TypeScript bilan to'liq type checking

### Struktura
```
/components
  /customer         # Mijozlar uchun komponentlar
    - CartButton.tsx
    - CategoryFilter.tsx
    - ProductCard.tsx
    - CartItemCard.tsx
    - CartSidebar.tsx
  /admin           # Admin paneli komponentlar
  - CustomerMenu.tsx
  - AdminDashboard.tsx
  - StaffPanel.tsx
/utils
  - api.ts          # API client (centralized)
  - translations.ts # Ko'p tillilik
  - categories.ts   # Kategoriya yordamchilari
/types
  - index.ts        # TypeScript turlar
/hooks
  - useAuth.tsx
  - useDataInitializer.tsx
```

## 🚀 Boshlash

### Demo hisoblar

**Admin hisobi:**
- Email: `admin@smartdine.uz`
- Parol: `admin123`

**Xodim hisobi:**
- Email: `staff@smartdine.uz`
- Parol: `staff123`

### Foydalanish qo'llanmasi

#### 1. Admin sifatida kirish
1. `/login` sahifasiga o'ting
2. Admin hisobi bilan kiring
3. Admin panelida barcha funksiyalardan foydalaning

#### 2. Mahsulotlar qo'shish
1. "Mahsulotlar" bo'limiga o'ting
2. "Yangi mahsulot" tugmasini bosing
3. 3 tilda nom va tavsifni kiriting
4. Narx va kategoriyani tanlang
5. **Rasm yuklash:**
   - "Rasm yuklash" maydoniga bosing va faylni tanlang
   - Yoki rasm URL ni kiriting
   - Rasm avtomatik Supabase Storage ga yuklanadi
6. Saqlang

#### 3. Kategoriya boshqaruvi
1. "Kategoriyalar" bo'limiga o'ting
2. "Yangi kategoriya" tugmasini bosing
3. 3 tilda (O'zbek, Ingliz, Rus) kategoriya nomini kiriting
4. Saqlang
5. Kategoriyalarni tahrirlash yoki o'chirish mumkin
6. **Diqqat:** Mahsulotlarda ishlatilayotgan kategoriyalarni o'chirib bo'lmaydi

#### 4. QR kod yaratish
1. "QR Kodlar" bo'limiga o'ting
2. "Yangi stol" tugmasini bosing
3. Stol raqamini kiriting
4. QR kodni yuklab oling va stolga qo'ying

#### 5. Mijoz interfeysi
1. QR kodni skaner qiling yoki `/menu/:tableId` URL ga kiring
2. Tilni tanlang (O'z/En/Ru)
3. Kategoriyalarni ko'ring
4. Mahsulotlarni savatga qo'shing
5. Izoh qo'shing (ixtiyoriy)
6. Buyurtma bering

## 🛠️ Texnologiyalar

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v6
- **Backend**: Supabase Edge Functions (Hono + Deno)
- **Auth**: Supabase Authentication
- **Database**: Supabase KV Store
- **Storage**: Supabase Storage (rasmlar uchun)
- **Charts**: Recharts
- **QR Codes**: qrcode library
- **Icons**: Lucide React

## 🎯 Yangi Qo'shilgan Funksiyalar

### 📤 Image Upload
- **Drag & Drop** yoki fayl tanlash orqali rasm yuklash
- **File validation**: Faqat rasm fayllar (JPEG, PNG, WebP, GIF)
- **Size limit**: Maksimal 5MB
- **Auto-storage**: Supabase Storage ga avtomatik yuklash
- **Public URL**: Yuklangan rasmlar uchun public URL
- **Preview**: Rasm yuklashdan oldin preview ko'rish

### 🏷️ Dynamic Categories
- **CRUD operatsiyalar**: Kategoriyalarni to'liq boshqarish
- **3 tillilik**: Har bir kategoriya uchun 3 tilda nom
- **Safe delete**: Ishlatilayotgan kategoriyalarni o'chirishni bloklash
- **Real-time sync**: Kategoriya o'zgarganda avtomatik yangilanadi
- **Dynamic dropdowns**: Mahsulot formalarida dinamik kategoriya ro'yxati

### 🔄 API Improvements
- **Centralized client**: Barcha API chaqiriqlar bitta joyda
- **Error handling**: To'liq error handling va logging
- **Type safety**: API responses uchun TypeScript types
- **File upload endpoint**: Alohida endpoint rasm yuklash uchun

---

**SmartDine** - zamonaviy restoran boshqaruv tizimi! 🚀🍽️