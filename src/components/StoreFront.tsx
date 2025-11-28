import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pill, Shirt, Plus, Package, Move, ChevronRight, Home, ChevronLeft } from 'lucide-react';
import { Product, CategoryDefinition, ScrubConfig, PrintableLogo } from '../types';
import { PRINTING_PRICES } from '../constants';

const MotionDiv = motion.div as any;

const Tooth = ({ size, className }: { size?: number | string, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 14C5.5 13.5 4.5 12 4.5 9.5C4.5 6 6.5 3 9 3C10.5 3 11.5 4 12 5C12.5 4 13.5 3 15 3C17.5 3 19.5 6 19.5 9.5C19.5 12 18.5 13.5 17 14" />
    <path d="M7 14L7.5 19.5C7.6 21 9 22 10.5 22C11.5 22 12 21 12 20V16.5" />
    <path d="M17 14L16.5 19.5C16.4 21 15 22 13.5 22C12.5 22 12 20" />
    <path d="M9 7C9 7 10 9 12 9C14 9 15 7 15 7" strokeOpacity="0.5" />
    <path d="M12 16.5V12" strokeOpacity="0.3" />
  </svg>
);

const SyringeIcon = ({ size, className }: { size?: number | string, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 3H15" /> <path d="M12 3V7" /> <path d="M8 7H16V17H8Z" /> <path d="M13 10H15" opacity="0.6"/> <path d="M13 12H15" opacity="0.6"/> <path d="M13 14H15" opacity="0.6"/> <path d="M10 17L11 18H13L14 17" /> <path d="M12 18V22" />
  </svg>
);

const EngineeringIcon = ({ size, className }: { size?: number | string, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 9V8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8V9" /> <path d="M4 9H20" strokeWidth="2" /> <path d="M12 2V5" opacity="0.5"/> <path d="M7 10V12C7 14.7614 9.23858 17 12 17C14.7614 17 17 14.7614 17 12V10" /> <path d="M4 21V19C4 17.8954 4.89543 17 6 17H18C19.1046 17 20 17.8954 20 19V21" />
  </svg>
);

const PhysicalTherapyIcon = ({ size, className }: { size?: number | string, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="5" r="2.5" /> <path d="M12 7.5V14" /> <path d="M7 7.5L12 9.5L17 7.5" /> <path d="M12 14L9 19" /> <path d="M12 14L15 19" /> <path d="M5 12C5 8.13401 8.13401 5 12 5" strokeOpacity="0.3" strokeDasharray="3 3"/> <path d="M19 12C19 15.866 16.866 19 13 19" strokeOpacity="0.3" strokeDasharray="3 3"/>
  </svg>
);

interface StoreFrontProps {
  products: Product[];
  categories: CategoryDefinition[];
  onAddToCart: (product: Product, config?: ScrubConfig) => void;
  language: 'en' | 'ar';
  printableLogos: PrintableLogo[];
}

export const StoreFront: React.FC<StoreFrontProps> = ({ products, categories, onAddToCart, language, printableLogos }) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
  
  const [isVisualizerOpen, setIsVisualizerOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'NAME' | 'LOGO' | null>(null);
  
  const [scrubConfig, setScrubConfig] = useState<ScrubConfig>({
    type: 'COAT',
    size: 'M',
    height: '',
    printedName: '',
    logoId: undefined,
    nameSize: 100,
    logoSize: 100,
    namePos: { x: 71, y: 35 },
    logoPos: { x: 71, y: 42 }
  });

  const DEFAULT_ICONS: Record<string, any> = {
    'Dental Tools': Tooth,
    'Pharmacy Tools': Pill,
    'Lab Coats & Scrubs': Shirt,
    'Engineering Tools': EngineeringIcon,
    'Nursing Supplies': SyringeIcon,
    'Physical Therapy': PhysicalTherapyIcon
  };

  const activeCategoryObj = categories.find(c => c.id === selectedCategory);
  const activeSubCategoryObj = activeCategoryObj?.subcategories?.find(s => s.id === selectedSubCategory);

  const handleCategoryClick = (catId: string) => {
    if (catId === 'Lab Coats & Scrubs') {
      setIsVisualizerOpen(true);
      return;
    }
    setSelectedCategory(catId);
    setSelectedSubCategory(null);
  };

  const handleSubCategoryClick = (subId: string) => {
      setSelectedSubCategory(subId);
  };

  const COAT_REALISTIC = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="w" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="%23ffffff"/><stop offset="1" stop-color="%23e0e0e0"/></linearGradient><filter id="s"><feDropShadow dx="2" dy="4" stdDeviation="6" flood-opacity="0.3"/></filter></defs><g filter="url(%23s)"><path d="M120,40 C150,30 250,30 280,40 L320,120 L310,480 C200,490 200,490 90,480 L80,120 Z" fill="url(%23w)" stroke="%23ccc"/><path d="M200,40 L200,480" stroke="%23d0d0d0" fill="none"/><path d="M200,40 L150,120 L120,40 Z" fill="%23f0f0f0"/><path d="M200,40 L250,120 L280,40 Z" fill="%23f0f0f0"/><rect x="80" y="300" width="70" height="80" rx="5" fill="%23fff" stroke="%23ddd"/><rect x="250" y="300" width="70" height="80" rx="5" fill="%23fff" stroke="%23ddd"/><path d="M260,140 L310,145 L310,190 Q285,200 260,190 Z" fill="%23fff" stroke="%23ddd" opacity="0.9"/></g></svg>`;
  const SCRUB_REALISTIC = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="%23004D40"/><stop offset="1" stop-color="%2300695C"/></linearGradient><filter id="d"><feDropShadow dx="2" dy="4" stdDeviation="6" flood-opacity="0.4"/></filter></defs><g filter="url(%23d)"><path d="M100,50 Q200,20 300,50 L340,150 L330,480 Q200,500 70,480 L60,150 Z" fill="url(%23g)"/><path d="M200,50 L200,150 L270,50" fill="%2300332a" opacity="0.2"/><path d="M260,140 L320,140 L320,200 Q290,210 260,200 Z" fill="%23004D40" stroke="%2300332a" opacity="0.6"/><rect x="70" y="320" width="80" height="90" rx="5" fill="%23004D40" stroke="%2300332a" opacity="0.4"/><rect x="250" y="320" width="80" height="90" rx="5" fill="%23004D40" stroke="%2300332a" opacity="0.4"/></g></svg>`;


  const generateDesignSnapshot = async (): Promise<string> => {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const WIDTH = 600;
        const HEIGHT = 750;
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(''); return; }

        const isCoat = scrubConfig.type === 'COAT';
        
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = isCoat ? COAT_REALISTIC : SCRUB_REALISTIC;
        
        img.onload = () => {
            ctx.drawImage(img, 0, 0, WIDTH, HEIGHT);
            ctx.textAlign = 'center'; 
            ctx.textBaseline = 'middle';
            
            if (scrubConfig.logoId) {
                const logoObj = printableLogos.find(l => l.id === scrubConfig.logoId);
                if (logoObj) {
                    const logoImg = new Image();
                    logoImg.crossOrigin = "Anonymous";
                    logoImg.src = logoObj.url;
                    logoImg.onload = () => { drawLogo(logoImg); drawText(); resolve(canvas.toDataURL('image/png')); };
                    logoImg.onerror = () => { drawText(); resolve(canvas.toDataURL('image/png')); }
                } else { drawText(); resolve(canvas.toDataURL('image/png')); }
            } else { drawText(); resolve(canvas.toDataURL('image/png')); }
        };
        img.onerror = () => resolve('');

        const drawLogo = (logoImage: HTMLImageElement) => {
             const x = (scrubConfig.logoPos?.x || 71) / 100 * WIDTH;
             const y = (scrubConfig.logoPos?.y || 42) / 100 * HEIGHT;
             const size = 50 * (scrubConfig.logoSize ? scrubConfig.logoSize / 100 : 1) * 1.5;
             ctx.save();
             ctx.globalCompositeOperation = isCoat ? 'multiply' : 'screen';
             ctx.globalAlpha = 0.9;
             ctx.drawImage(logoImage, x - size/2, y - size/2, size, size);
             ctx.restore();
        }

        const drawText = () => {
            if (scrubConfig.printedName) {
                const x = (scrubConfig.namePos?.x || 71) / 100 * WIDTH;
                const y = (scrubConfig.namePos?.y || 35) / 100 * HEIGHT;
                const fontSize = 16 * (scrubConfig.nameSize ? scrubConfig.nameSize / 100 : 1) * 1.5;
                ctx.save();
                ctx.font = `italic 600 ${fontSize}px "EB Garamond", serif`;
                ctx.fillStyle = isCoat ? '#1a1a1a' : '#e0e0e0';
                ctx.globalCompositeOperation = isCoat ? 'multiply' : 'screen';
                ctx.globalAlpha = 0.9;
                ctx.translate(x, y);
                ctx.rotate(-1 * Math.PI / 180);
                ctx.fillText(scrubConfig.printedName, 0, 0);
                ctx.restore();
            }
        }
    });
  };

  const handleVisualizerAddToCart = async () => {
     const baseProduct = products.find(p => p.category === 'Lab Coats & Scrubs') || {
       id: 'custom-scrub', name: scrubConfig.type === 'COAT' ? 'Dental Lab Coat' : 'Medical Scrub', price: scrubConfig.type === 'COAT' ? 350 : 400, buyPrice: 150, description: 'Customized', category: 'Lab Coats & Scrubs', image: '' 
     };
     const snapshot = await generateDesignSnapshot();
     let finalPrice = baseProduct.price;
     if (scrubConfig.printedName) finalPrice += PRINTING_PRICES.NAME;
     if (scrubConfig.logoId) finalPrice += PRINTING_PRICES.LOGO;

     onAddToCart({ ...baseProduct, price: finalPrice }, { ...scrubConfig, previewImage: snapshot });
     setIsVisualizerOpen(false);
     setScrubConfig({ type: 'COAT', size: 'M', height: '', printedName: '', logoId: undefined, nameSize: 100, logoSize: 100, namePos: { x: 71, y: 35 }, logoPos: { x: 71, y: 42 } });
  };

  const handlePointerDown = (e: React.PointerEvent, type: 'NAME' | 'LOGO') => {
    e.stopPropagation(); e.preventDefault(); setDragging(type);
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !containerRef.current) return;
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    if (dragging === 'NAME') setScrubConfig(prev => ({ ...prev, namePos: { x: clampedX, y: clampedY } }));
    else setScrubConfig(prev => ({ ...prev, logoPos: { x: clampedX, y: clampedY } }));
  };
  const handlePointerUp = () => setDragging(null);

  if (isVisualizerOpen) {
    const activeLogo = printableLogos.find(l => l.id === scrubConfig.logoId);
    const isCoat = scrubConfig.type === 'COAT';
    
    return (
      <div className="fixed inset-0 z-50 bg-[#111] flex flex-col lg:flex-row select-none overflow-hidden" onPointerUp={handlePointerUp}>
        <div className="relative flex-1 bg-[#e5e5e5] flex items-center justify-center overflow-hidden shadow-inner h-[50vh] lg:h-full shrink-0"
             style={{ backgroundImage: 'radial-gradient(circle at center, #fff 0%, #ccc 100%)', touchAction: 'none' }}
             onPointerMove={handlePointerMove}>
             
            <button onClick={() => setIsVisualizerOpen(false)} className="absolute top-4 left-4 z-50 bg-black/80 text-white px-3 py-1 rounded-full flex items-center gap-2 hover:bg-black transition-colors cursor-pointer text-sm">
                <ChevronLeft size={14}/> {language === 'en' ? 'Back' : 'رجوع'}
            </button>

            <div ref={containerRef} className="relative w-full max-w-[500px] h-full flex items-center justify-center p-4">
                <img src={isCoat ? COAT_REALISTIC : SCRUB_REALISTIC} alt="Garment" className="h-full w-auto object-contain drop-shadow-2xl pointer-events-none" crossOrigin="anonymous"/>

                {scrubConfig.printedName && (
                    <div onPointerDown={(e) => handlePointerDown(e, 'NAME')}
                        className="absolute cursor-move hover:ring-2 ring-medical-400 rounded p-1"
                        style={{ top: `${scrubConfig.namePos?.y}%`, left: `${scrubConfig.namePos?.x}%`, transform: 'translate(-50%, -50%) rotate(-1deg)', zIndex: dragging === 'NAME' ? 50 : 10 }}>
                        <div style={{ fontFamily: '"EB Garamond", serif', fontStyle: 'italic', fontWeight: '600', fontSize: `${16 * (scrubConfig.nameSize ? scrubConfig.nameSize / 100 : 1)}px`, color: isCoat ? '#1a1a1a' : '#e0e0e0', mixBlendMode: isCoat ? 'multiply' : 'screen', opacity: 0.9 }}>
                            {scrubConfig.printedName}
                        </div>
                    </div>
                )}
                {activeLogo && (
                    <div onPointerDown={(e) => handlePointerDown(e, 'LOGO')}
                        className="absolute cursor-move hover:ring-2 ring-medical-400 rounded p-1"
                        style={{ top: `${scrubConfig.logoPos?.y}%`, left: `${scrubConfig.logoPos?.x}%`, transform: 'translate(-50%, -50%)', zIndex: dragging === 'LOGO' ? 50 : 10 }}>
                        <img src={activeLogo.url} style={{ width: `${50 * (scrubConfig.logoSize ? scrubConfig.logoSize / 100 : 1)}px`, height: 'auto', mixBlendMode: isCoat ? 'multiply' : 'screen', opacity: 0.9, filter: isCoat ? 'contrast(1.1) sepia(0.1)' : 'brightness(1.1)' }} className="pointer-events-none" />
                    </div>
                )}
            </div>
        </div>

        <div className="w-full lg:w-[400px] bg-[#1a1a1a] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col h-[50vh] lg:h-full shrink-0">
            <div className="p-4 border-b border-white/10 shrink-0">
                <h2 className="text-xl font-bold text-medical-400 flex items-center gap-2"><Move size={20} />{language === 'en' ? 'Design Studio' : 'استوديو التصميم'}</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                 <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase">{language === 'en' ? 'Garment Type' : 'نوع الزي'}</label>
                    <div className="flex bg-black/50 rounded-lg p-1">
                        <button onClick={() => setScrubConfig({ ...scrubConfig, type: 'COAT' })} className={`flex-1 py-2 rounded text-sm font-bold ${isCoat ? 'bg-white text-black' : 'text-gray-400'}`}>{language === 'en' ? 'Lab Coat' : 'بالطو'}</button>
                        <button onClick={() => setScrubConfig({ ...scrubConfig, type: 'SCRUB' })} className={`flex-1 py-2 rounded text-sm font-bold ${!isCoat ? 'bg-medical-600 text-white' : 'text-gray-400'}`}>{language === 'en' ? 'Scrub' : 'سكراب'}</button>
                    </div>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase">{language === 'en' ? 'Name' : 'الاسم'}</label>
                    <input type="text" className="w-full bg-black/50 border border-white/20 rounded-lg px-3 py-2 text-sm" placeholder={language === 'en' ? 'Dr. Name' : 'د. الاسم'} value={scrubConfig.printedName} onChange={e => setScrubConfig({ ...scrubConfig, printedName: e.target.value })} />
                    {scrubConfig.printedName && <input type="range" min="50" max="200" value={scrubConfig.nameSize || 100} onChange={(e) => setScrubConfig({...scrubConfig, nameSize: Number(e.target.value)})} className="w-full h-1 bg-gray-700 rounded-lg mt-2"/>}
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 uppercase">{language === 'en' ? 'Logo' : 'الشعار'}</label>
                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                        {printableLogos.map(logo => (
                            <div key={logo.id} onClick={() => setScrubConfig({ ...scrubConfig, logoId: scrubConfig.logoId === logo.id ? undefined : logo.id })} className={`shrink-0 w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center border ${scrubConfig.logoId === logo.id ? 'border-medical-400 bg-white/10' : 'border-transparent'}`}>
                                <img src={logo.url} className="w-8 h-8 object-contain" />
                            </div>
                        ))}
                    </div>
                    {scrubConfig.logoId && <input type="range" min="50" max="200" value={scrubConfig.logoSize || 100} onChange={(e) => setScrubConfig({...scrubConfig, logoSize: Number(e.target.value)})} className="w-full h-1 bg-gray-700 rounded-lg"/>}
                 </div>

                 <div className="grid grid-cols-2 gap-2">
                     <div>
                        <label className="text-[10px] text-gray-400 uppercase">{language === 'en' ? 'Size' : 'المقاس'}</label>
                        <select className="w-full bg-black/50 border border-white/20 rounded-lg p-2 text-sm" value={scrubConfig.size} onChange={(e) => setScrubConfig({...scrubConfig, size: e.target.value})}>
                            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="text-[10px] text-gray-400 uppercase">{language === 'en' ? 'Height' : 'الطول'}</label>
                        <input type="number" className="w-full bg-black/50 border border-white/20 rounded-lg p-2 text-sm" value={scrubConfig.height} onChange={(e) => setScrubConfig({...scrubConfig, height: e.target.value})} placeholder="175" />
                     </div>
                 </div>
            </div>

            <div className="p-4 bg-black/20 border-t border-white/10 shrink-0">
                <button onClick={handleVisualizerAddToCart} className="w-full py-3 bg-medical-600 text-white font-bold rounded-lg text-sm md:text-base">
                    {language === 'en' ? 'Confirm' : 'تأكيد وإضافة'}
                </button>
            </div>
        </div>
      </div>
    );
  }

  let viewMode: 'CATEGORIES' | 'SUBCATEGORIES' | 'PRODUCTS' = 'CATEGORIES';
  if (selectedCategory) {
      if (activeCategoryObj?.subcategories && activeCategoryObj.subcategories.length > 0 && !selectedSubCategory) {
          viewMode = 'SUBCATEGORIES';
      } else {
          viewMode = 'PRODUCTS';
      }
  }

  return (
    <div id="store-section">
      {selectedCategory && (
          <div className="flex flex-wrap items-center gap-2 mb-6 text-xs md:text-sm text-gray-400 bg-white/5 w-fit px-3 py-2 rounded-full">
              <button onClick={() => {setSelectedCategory(null); setSelectedSubCategory(null);}} className="hover:text-white flex items-center gap-1"><Home size={12}/> {language === 'en' ? 'Home' : 'الرئيسية'}</button>
              <ChevronRight size={12} className={language === 'ar' ? 'rotate-180' : ''}/>
              <button onClick={() => setSelectedSubCategory(null)} className={`${viewMode === 'SUBCATEGORIES' ? 'text-white font-bold' : 'hover:text-white'}`}>{language === 'en' ? activeCategoryObj?.name.en : activeCategoryObj?.name.ar}</button>
              {selectedSubCategory && <><ChevronRight size={12} className={language === 'ar' ? 'rotate-180' : ''}/><span className="text-white font-bold">{language === 'en' ? activeSubCategoryObj?.name.en : activeSubCategoryObj?.name.ar}</span></>}
          </div>
      )}

      {viewMode === 'CATEGORIES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-16">
            {categories.map((cat) => {
            const InternalIcon = DEFAULT_ICONS[cat.id] || Package;
            return (
                <MotionDiv key={cat.id} onClick={() => handleCategoryClick(cat.id)} className={`relative p-6 rounded-2xl border border-white/10 bg-white/5 cursor-pointer overflow-hidden group`} whileHover={{ scale: 1.02, y: -5 }}>
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-medical-400`}></div>
                <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="mb-4 transform group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                    {cat.iconUrl ? <img src={cat.iconUrl} alt={cat.name.en} className="w-20 h-20 md:w-24 md:h-24 object-contain drop-shadow-lg" /> : <InternalIcon size={48} className="md:w-14 md:h-14 text-white/80" />}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold">{language === 'en' ? cat.name.en : cat.name.ar}</h3>
                    {cat.subcategories && cat.subcategories.length > 0 && <span className="text-[10px] text-medical-400 mt-2 bg-medical-400/10 px-2 py-1 rounded">{cat.subcategories.length} {language === 'en' ? 'Specialties' : 'تخصصات'}</span>}
                </div>
                </MotionDiv>
            );
            })}
        </div>
      )}

      {viewMode === 'SUBCATEGORIES' && activeCategoryObj && (
          <div className="animate-fade-in">
              <h2 className="text-xl md:text-2xl font-bold mb-6 flex items-center gap-2"><span className="text-medical-400">{language === 'en' ? activeCategoryObj.name.en : activeCategoryObj.name.ar}</span><span className="text-gray-500 text-lg font-normal">/ {language === 'en' ? 'Select Specialty' : 'اختر التخصص'}</span></h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                  {activeCategoryObj.subcategories?.map((sub) => (
                      <button key={sub.id} onClick={() => handleSubCategoryClick(sub.id)} className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-medical-400 p-4 md:p-6 rounded-xl flex flex-col items-center gap-3 transition-all group text-center">
                          <div className="w-12 h-12 md:w-16 md:h-16 bg-black/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                {sub.iconUrl ? <img src={sub.iconUrl} className="w-8 h-8 md:w-10 md:h-10 object-contain" /> : <Package size={20} className="md:w-6 md:h-6 text-gray-400 group-hover:text-medical-400" />}
                          </div>
                          <span className="font-bold text-xs md:text-sm">{language === 'en' ? sub.name.en : sub.name.ar}</span>
                      </button>
                  ))}
              </div>
          </div>
      )}

      {viewMode === 'PRODUCTS' && (
          <MotionDiv layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 animate-fade-in">
            <AnimatePresence>
            {products.filter(p => {
                if (selectedCategory && p.category !== selectedCategory) return false;
                if (selectedSubCategory && p.subcategory !== selectedSubCategory) return false;
                return true;
            }).map((product) => (
                <MotionDiv layout key={product.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-medical-400/50 transition-all hover:shadow-[0_0_20px_rgba(38,166,154,0.2)] group flex flex-col">
                <div className="relative h-40 md:h-48 overflow-hidden shrink-0">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"/>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => onAddToCart(product)} className="bg-medical-400 text-black p-3 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform"><Plus size={24} /></button>
                    </div>
                </div>
                <div className="p-4 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-1">
                        <div className="text-[10px] text-medical-400 uppercase tracking-wider truncate max-w-[70%]">{categories.find(c => c.id === product.category)?.name[language] || product.category}</div>
                        {product.subcategory && <div className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-gray-300 truncate">{activeCategoryObj?.subcategories?.find(s => s.id === product.subcategory)?.name[language]}</div>}
                    </div>
                    <h3 className="font-bold text-base md:text-lg mb-2 truncate">{product.name}</h3>
                    <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="text-lg md:text-xl font-light">{product.price} EGP</span>
                    <button onClick={() => onAddToCart(product)} className="text-xs md:text-sm text-medical-400 hover:text-white transition-colors">{language === 'en' ? 'Add to Cart' : 'أضف للسلة'}</button>
                    </div>
                </div>
                </MotionDiv>
            ))}
            </AnimatePresence>
        </MotionDiv>
      )}
    </div>
  );
};