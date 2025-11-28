
import React, { useState, useEffect } from 'react';
import { StorageService } from './services/storage'; 
import { db } from './services/firebase';
import { collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { Product, CartItem, Order, UserRole, CategoryDefinition, PrintableLogo, ScrubConfig } from './types';
import { INITIAL_PRODUCTS, DEFAULT_SETTINGS, DEFAULT_CATEGORIES, INITIAL_LOGOS } from './constants';
import { Layout } from './components/Layout';
import { Hero } from './components/Hero';
import { StoreFront } from './components/StoreFront';
import { CartCheckout } from './components/CartCheckout';
import { Auth } from './components/admin/Auth';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';

const MotionDiv = motion.div as any;

const SuccessSplash: React.FC<{ language: 'en' | 'ar' }> = ({ language }) => {
  const particles = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 3,
    size: 20 + Math.random() * 40
  }));

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-medical-900 to-black flex flex-col items-center justify-center text-center overflow-hidden">
      {particles.map((p) => (
        <MotionDiv
          key={p.id}
          initial={{ y: -100, x: `${p.left}vw`, opacity: 0, rotate: 0 }}
          animate={{ y: '110vh', opacity: [0, 1, 1, 0], rotate: 360 }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
          className="absolute text-medical-400/20"
          style={{ top: 0 }}
        >
          <Check size={p.size} />
        </MotionDiv>
      ))}
      <MotionDiv
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="relative z-10 bg-white/5 backdrop-blur-md p-12 rounded-3xl border border-medical-400/30 shadow-[0_0_50px_rgba(38,166,154,0.3)] max-w-2xl w-[90%]"
      >
        <MotionDiv animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
          <Check size={64} className="text-white" strokeWidth={4} />
        </MotionDiv>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">{language === 'en' ? 'Order Placed Successfully!' : 'تم اتمام طلبك بنجاح!'}</h1>
        <p className="text-xl md:text-2xl text-medical-100 leading-relaxed">{language === 'en' ? 'We will contact you shortly.' : 'سيتم التواصل معك في أقرب وقت.'}</p>
      </MotionDiv>
    </div>
  );
};

const App: React.FC = () => {
  const [view, setView] = useState<string>('HOME');
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<CategoryDefinition[]>([]);
  const [printableLogos, setPrintableLogos] = useState<PrintableLogo[]>([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');
  const [showSuccessSplash, setShowSuccessSplash] = useState(false);

  useEffect(() => {
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      const items = snap.docs.map(doc => doc.data() as Product);
      setProducts(items);
      if (items.length === 0 && !localStorage.getItem('products_seeded')) {
         const batch = writeBatch(db);
         INITIAL_PRODUCTS.forEach(p => batch.set(doc(db, 'products', p.id), p));
         batch.commit().then(() => localStorage.setItem('products_seeded', 'true'));
      }
    });

    const unsubCategories = onSnapshot(collection(db, 'categories'), (snap) => {
      const items = snap.docs.map(doc => doc.data() as CategoryDefinition);
      setCategories(items.length ? items : []);
       if (items.length === 0 && !localStorage.getItem('cats_seeded')) {
         const batch = writeBatch(db);
         DEFAULT_CATEGORIES.forEach(c => batch.set(doc(db, 'categories', c.id), c));
         batch.commit().then(() => localStorage.setItem('cats_seeded', 'true'));
      }
    });

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      const items = snap.docs.map(doc => doc.data() as Order).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setOrders(items);
    });

    const unsubLogos = onSnapshot(collection(db, 'logos'), (snap) => {
      const items = snap.docs.map(doc => doc.data() as PrintableLogo);
      setPrintableLogos(items);
       if (items.length === 0 && !localStorage.getItem('logos_seeded')) {
         const batch = writeBatch(db);
         INITIAL_LOGOS.forEach(l => batch.set(doc(db, 'logos', l.id), l));
         batch.commit().then(() => localStorage.setItem('logos_seeded', 'true'));
      }
    });

    const unsubSettings = onSnapshot(doc(db, 'app_data', 'settings'), (snap) => {
        if (snap.exists()) {
            setSettings(snap.data() as any);
        } else {
            setDoc(doc(db, 'app_data', 'settings'), DEFAULT_SETTINGS);
        }
    });

    setCart(StorageService.load('cart', []));

    return () => {
        unsubProducts();
        unsubCategories();
        unsubOrders();
        unsubLogos();
        unsubSettings();
    };
  }, []);

  useEffect(() => StorageService.save('cart', cart), [cart]);

  const addToCart = (product: Product, config?: ScrubConfig) => {
    setCart(prev => config ? [...prev, { ...product, quantity: 1, scrubConfig: config }] : (
      prev.find(i => i.id === product.id && !i.scrubConfig) 
      ? prev.map(i => i.id === product.id && !i.scrubConfig ? { ...i, quantity: i.quantity + 1 } : i) 
      : [...prev, { ...product, quantity: 1 }]
    ));
  };

  const updateQuantity = (id: string, delta: number) => setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));

  const dataURItoBlob = (dataURI: string) => {
    const byteString = atob(dataURI.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    return new Blob([ab], { type: dataURI.split(',')[0].split(':')[1].split(';')[0] });
  };

  const sendTelegramNotification = async (order: Order) => {
    const token = settings.telegramBotToken || DEFAULT_SETTINGS.telegramBotToken;
    const chatIdsString = settings.telegramChatId || DEFAULT_SETTINGS.telegramChatId;
    
    if (!token || !chatIdsString) return;
    
    const chatIds = chatIdsString.split(',').map(id => id.trim()).filter(Boolean);

    const itemsFormatted = order.items.map((item, index) => {
        let itemLine = `<b>${index + 1}. ${item.name}</b>\n   └ الكمية: ${item.quantity} | السعر: ${item.price * item.quantity} EGP`;
        if (item.scrubConfig) {
            itemLine += `\n   └ <i>[${item.scrubConfig.type}] مقاس: ${item.scrubConfig.size}</i>`;
            if (item.scrubConfig.printedName) itemLine += `\n   └ <i>طباعة: "${item.scrubConfig.printedName}"</i>`;
        }
        return itemLine;
    }).join('\n----------------------------\n');

    const paymentAr = order.paymentMethod === 'COD' ? 'الدفع عند الاستلام 💵' : (order.paymentMethod === 'WALLET' ? 'محفظة إلكترونية 📱' : 'انستاباى 🏦');

    const message = `
<b>🧾 طلب جديد (New Order) #${order.id.slice(-6)}</b>
➖➖➖➖➖➖➖➖➖➖
<b>👤 بيانات العميل:</b>
<b>الاسم:</b> ${order.customerName}
<b>الهاتف:</b> ${order.phone}
<b>كود الطالب:</b> ${order.studentCode}
<b>العنوان:</b> ${order.address}

➖➖➖➖➖➖➖➖➖➖
<b>📦 المنتجات المطلوبة:</b>
----------------------------
${itemsFormatted}
----------------------------

➖➖➖➖➖➖➖➖➖➖
<b>💰 الإجمالي النهائي: ${order.total} ج.م</b>
<b>💳 طريقة الدفع:</b> ${paymentAr}
${order.isFreeShipping ? '<i>✅ شحن مجاني (جامعة)</i>' : '<i>🚚 مصاريف الشحن: 50 ج.م</i>'}
${order.paymentReceipt ? '\n<b>📎 مرفق صورة إيصال الدفع بالأسفل 👇</b>' : ''}
`;

    for (const chatId of chatIds) {
        const urlBase = `https://api.telegram.org/bot${token}`;
        
        try {
             await fetch(`${urlBase}/sendMessage`, { 
                 method: 'POST', 
                 headers: { 'Content-Type': 'application/json' }, 
                 body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'HTML' }) 
             });
        } catch (e) { console.error('Telegram Text Error', e); }

        if (order.paymentReceipt) {
             const formData = new FormData();
             formData.append('chat_id', chatId);
             formData.append('photo', dataURItoBlob(order.paymentReceipt), 'receipt.jpg');
             formData.append('caption', `📎 إيصال الدفع للطلب #${order.id.slice(-6)}`);
             try { await fetch(`${urlBase}/sendPhoto`, { method: 'POST', body: formData }); } catch (e) { console.error('Receipt Err', e); }
        }

        for (const item of order.items) {
             if (item.scrubConfig?.previewImage) {
                 const formData = new FormData();
                 formData.append('chat_id', chatId);
                 formData.append('photo', dataURItoBlob(item.scrubConfig.previewImage), 'design_preview.png');
                 formData.append('caption', `🎨 تصميم المنتج: ${item.name} (${item.scrubConfig.type}) للطلب #${order.id.slice(-6)}\n(استخدم هذه الصورة للطباعة)`);
                 try { await fetch(`${urlBase}/sendPhoto`, { method: 'POST', body: formData }); } catch (e) { console.error('Design Preview Err', e); }
             }
        }
    }
  };

  const submitOrder = async (orderData: any) => {
    const newOrder: Order = { id: `ORD-${Date.now()}`, date: new Date().toISOString(), status: 'PENDING', ...orderData };
    
    await setDoc(doc(db, 'orders', newOrder.id), newOrder);
    
    setCart([]);
    sendTelegramNotification(newOrder);
    setShowSuccessSplash(true);
    setTimeout(() => { setShowSuccessSplash(false); setView('HOME'); }, 8000);
  };

  const addCategory = async (cat: CategoryDefinition) => {
      await setDoc(doc(db, 'categories', cat.id), cat);
  };

  const deleteCategory = async (id: string) => {
      await deleteDoc(doc(db, 'categories', id));
  };

  const handleUpdateSettings = async (newSettings: any) => {
      await setDoc(doc(db, 'app_data', 'settings'), newSettings);
  };

  const handleAddProduct = async (p: Product) => {
      await setDoc(doc(db, 'products', p.id), p);
  };

  const handleUpdateProduct = async (p: Product) => {
      await setDoc(doc(db, 'products', p.id), p);
  };

  const handleDeleteProduct = async (id: string) => {
      await deleteDoc(doc(db, 'products', id));
  };
  
  const handleUpdateOrderStatus = async (id: string, status: any) => {
      await updateDoc(doc(db, 'orders', id), { status });
  };
  
  const handleDeleteOrder = async (id: string) => {
      await deleteDoc(doc(db, 'orders', id));
  };
  
  const handleAddLogo = async (l: PrintableLogo) => {
      await setDoc(doc(db, 'logos', l.id), l);
  };
  
  const handleDeleteLogo = async (id: string) => {
      await deleteDoc(doc(db, 'logos', id));
  };

  const renderContent = () => {
    switch (view) {
      case 'LOGIN': return <Auth onLogin={(role) => { setUserRole(role); setView('ADMIN_DASHBOARD'); }} />;
      case 'CART': return <CartCheckout cart={cart} onUpdateQuantity={updateQuantity} onRemove={removeFromCart} onSubmitOrder={submitOrder} language={language} paymentNumber={settings.paymentNumber} instapayNumber={settings.instapayNumber} printableLogos={printableLogos} />;
      case 'ADMIN_DASHBOARD': return userRole === UserRole.ADMIN ? (
        <AdminDashboard 
          products={products} orders={orders} categories={categories} settings={settings}
          onUpdateSettings={handleUpdateSettings} 
          onAddProduct={handleAddProduct} 
          onUpdateProduct={handleUpdateProduct} 
          onDeleteProduct={handleDeleteProduct} 
          onAddCategory={addCategory} onDeleteCategory={deleteCategory} 
          onUpdateOrderStatus={handleUpdateOrderStatus} 
          onDeleteOrder={handleDeleteOrder}
          printableLogos={printableLogos} onAddLogo={handleAddLogo} onDeleteLogo={handleDeleteLogo}
        />
      ) : <div className="text-center py-10">Access Denied.</div>;
      default: return <><Hero language={language} founderImageUrl={settings.founderImageUrl} /><StoreFront products={products} categories={categories} onAddToCart={addToCart} language={language} printableLogos={printableLogos} /></>;
    }
  };

  return (
    <>
        <AnimatePresence>{showSuccessSplash && <MotionDiv initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100]"><SuccessSplash language={language} /></MotionDiv>}</AnimatePresence>
        <Layout 
            cartCount={cart.reduce((acc, i) => acc + i.quantity, 0)} 
            onNavigate={setView} 
            currentLanguage={language} 
            onToggleLanguage={() => setLanguage(l => l === 'en' ? 'ar' : 'en')} 
            userRole={userRole} 
            onLogout={() => { setUserRole(UserRole.GUEST); setView('HOME'); }} 
            logoUrl={settings.logoUrl} 
            contactPhone={settings.contactPhone} 
            currentView={view}
            products={products}
            onAddToCart={addToCart}
        >
          {renderContent()}
        </Layout>
    </>
  );
};

export default App;