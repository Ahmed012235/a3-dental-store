import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Globe, LogOut, Settings, Send, X, Search } from 'lucide-react';
import { UserRole, Product } from '../types';

// Bypass strict type checking for motion components
const MotionDiv = motion.div as any;

interface LayoutProps {
  children: React.ReactNode;
  cartCount: number;
  onNavigate: (view: any) => void;
  currentLanguage: 'en' | 'ar';
  onToggleLanguage: () => void;
  userRole: UserRole;
  onLogout: () => void;
  logoUrl?: string;
  contactPhone?: string;
  currentView: string;
  products?: Product[];
  onAddToCart?: (p: Product) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  cartCount,
  onNavigate,
  currentLanguage,
  onToggleLanguage,
  userRole,
  onLogout,
  logoUrl,
  contactPhone,
  currentView,
  products = [],
  onAddToCart
}) => {
  const isRTL = currentLanguage === 'ar';
  const [clickCount, setClickCount] = useState(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- SEARCH STATE ---
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSecretLogoClick = () => {
    if (clickTimer.current) clearTimeout(clickTimer.current);
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount === 3) {
      if (userRole === UserRole.ADMIN) onNavigate('ADMIN_DASHBOARD');
      else onNavigate('LOGIN');
      setClickCount(0);
    } else {
      onNavigate('HOME');
      clickTimer.current = setTimeout(() => { setClickCount(0); }, 500);
    }
  };

  const handleWhatsAppClick = () => {
      if (!contactPhone) return;
      const cleanPhone = contactPhone.replace(/[^0-9]/g, '');
      window.open(`https://wa.me/${cleanPhone}`, '_blank');
  };

  // Search Logic
  const filteredProducts = products.filter(p => {
    if (!searchQuery) return false;
    const q = searchQuery.toLowerCase();
    return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.keywords && p.keywords.toLowerCase().includes(q))
    );
  });

  return (
    <div className={`min-h-screen bg-gradient-to-b from-[#001510] to-slate-900 text-white ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-medical-900/90 backdrop-blur-md border-b border-medical-600/30 shadow-lg no-print transition-all">
        <div className="container mx-auto max-w-7xl px-4 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group select-none flex-shrink-0" onClick={handleSecretLogoClick}>
            <div className="flex items-center justify-center gap-3">
                 {logoUrl ? (
                   <img src={logoUrl} alt="A3 Brand" className="h-10 md:h-14 w-auto object-contain transition-all" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).parentElement!.querySelector('.fallback-logo')!.classList.remove('hidden'); }} />
                 ) : null}
                 <div className={`fallback-logo flex items-center ${logoUrl ? 'hidden' : ''}`}>
                    <span className="text-4xl md:text-5xl lg:text-6xl font-serif italic font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 filter drop-shadow-lg pr-2">A3</span>
                 </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
             {/* SEARCH BUTTON */}
             {userRole === UserRole.GUEST && (
                <button 
                onClick={() => setIsSearchOpen(true)}
                className="p-2 hover:bg-medical-400/20 rounded-full transition-all flex-shrink-0 text-medical-400"
                >
                <Search size={20} className="md:w-5 md:h-5" />
                </button>
             )}

            <button onClick={onToggleLanguage} className="p-2 hover:bg-white/10 rounded-full transition-colors flex-shrink-0"><Globe size={18} className="md:w-5 md:h-5" /></button>
            {userRole === UserRole.GUEST ? (
              <div className="relative group">
                <button onClick={() => onNavigate('CART')} className="p-2 hover:bg-white/10 rounded-full transition-colors relative flex-shrink-0">
                  <ShoppingCart size={18} className="md:w-5 md:h-5" />
                  {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] md:text-xs w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center font-bold animate-bounce">{cartCount}</span>}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 md:gap-3">
                <button onClick={() => onNavigate('ADMIN_DASHBOARD')} className="flex items-center gap-2 px-2 py-1 md:px-3 bg-medical-600/50 border border-medical-400 rounded-lg hover:bg-medical-600 transition-colors"><Settings size={14} className="md:w-4 md:h-4" /><span className="text-xs md:text-sm font-bold hidden sm:inline">{isRTL ? 'لوحة التحكم' : 'Dashboard'}</span></button>
                <button onClick={onLogout} className="p-2 hover:bg-red-500/20 text-red-400 rounded-full transition-colors"><LogOut size={18} className="md:w-5 md:h-5" /></button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="container mx-auto max-w-7xl px-4 py-6 md:py-8 min-h-[calc(100vh-80px)]">{children}</main>

      {/* SEARCH MODAL */}
      <AnimatePresence>
        {isSearchOpen && (
          <MotionDiv 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col pt-0 md:pt-20 items-center p-4 md:p-8"
          >
             <div className="w-full max-w-3xl flex flex-col h-full md:h-auto">
                 <div className="flex justify-between items-center mb-6 pt-4 md:pt-0">
                     <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Search className="text-medical-400"/> {isRTL ? 'بحث ذكي' : 'Smart Search'}</h2>
                     <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="p-2 bg-white/10 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-colors"><X size={24}/></button>
                 </div>
                 
                 <div className="relative mb-8">
                     <input 
                        autoFocus
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={isRTL ? 'ابحث عن اسم المنتج، الوصف، أو الكلمات الدلالية (مثلاً: واكس، صابون)...' : 'Search product name, description or tags (e.g. wax, soap)...'}
                        className="w-full bg-white/5 border border-white/20 rounded-2xl px-6 py-4 text-lg md:text-xl focus:border-medical-400 outline-none transition-all shadow-[0_0_30px_rgba(38,166,154,0.1)]"
                     />
                     <Search className="absolute top-1/2 -translate-y-1/2 right-6 text-gray-400 pointer-events-none" size={24} />
                 </div>

                 <div className="flex-1 overflow-y-auto custom-scrollbar md:max-h-[60vh]">
                     {searchQuery && filteredProducts.length === 0 && (
                         <div className="text-center py-12 text-gray-500">
                             <p>{isRTL ? 'لا توجد نتائج مطابقة.' : 'No matching products found.'}</p>
                         </div>
                     )}
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {filteredProducts.map(product => (
                             <div key={product.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex gap-4 items-center hover:bg-white/10 transition-colors group">
                                 <img src={product.image} className="w-16 h-16 rounded-lg object-cover bg-black/30" alt={product.name}/>
                                 <div className="flex-1 min-w-0">
                                     <h4 className="font-bold truncate text-white">{product.name}</h4>
                                     <div className="text-xs text-medical-400 mb-1">{product.category}</div>
                                     <div className="text-lg font-light">{product.price} EGP</div>
                                 </div>
                                 <button onClick={() => { onAddToCart && onAddToCart(product); setIsSearchOpen(false); setSearchQuery(''); }} className="bg-medical-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                     {isRTL ? 'أضف' : 'Add'}
                                 </button>
                             </div>
                         ))}
                     </div>
                 </div>
             </div>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* Floating Support Button */}
      {contactPhone && currentView !== 'ADMIN_DASHBOARD' && (
          <button onClick={handleWhatsAppClick} className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 bg-green-600 hover:bg-green-500 text-white p-3 md:p-4 rounded-full shadow-2xl hover:scale-110 transition-all group animate-fade-in flex items-center gap-2">
             <Send className="transform -rotate-45 group-hover:rotate-0 transition-transform w-5 h-5 md:w-6 md:h-6" />
             <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold whitespace-nowrap text-sm md:text-base">{isRTL ? 'خدمة العملاء' : 'Support'}</span>
          </button>
      )}
    </div>
  );
};