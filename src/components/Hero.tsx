
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cpu, Code, Calendar, Users, User } from 'lucide-react';

const MotionH1 = motion.h1 as any;
const MotionP = motion.p as any;
const MotionButton = motion.button as any;
const MotionDiv = motion.div as any;

interface HeroProps {
  language: 'en' | 'ar';
  founderImageUrl?: string;
}

export const Hero: React.FC<HeroProps> = ({ language, founderImageUrl }) => {
  const isEn = language === 'en';
  const [showFounders, setShowFounders] = useState(false);

  const founder = {
    image: founderImageUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    name: { en: 'Eng. Ahmed Abdelzaher Rabie', ar: 'م. أحمد عبدالظاهر ربيع' },
    birth: { en: 'Born 4/7/2005', ar: 'مواليد ٤ / ٧ / ٢٠٠٥' },
    edu: { en: 'Computer Science Student', ar: 'يدرس Computer Science' },
    desc: { en: 'Founder & 3 Co-founders', ar: 'أسس الشركة هو و ٣ من أصدقائه' }
  };

  return (
    <>
      <section className="relative min-h-[300px] md:h-[400px] rounded-3xl overflow-hidden bg-gradient-to-r from-medical-900 to-black border border-medical-600/20 mb-8 md:mb-12 flex items-center justify-center text-center px-4 py-10 md:py-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        
        <div className="relative z-10 max-w-2xl">
          <MotionH1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl sm:text-4xl md:text-7xl font-bold mb-4 leading-tight"
          >
            {isEn ? "Welcome to " : "أهلاً بك في "}
            <span className="text-medical-400 font-serif italic block md:inline mt-2 md:mt-0">A3 STORE</span>
          </MotionH1>
          
          <MotionP 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-base md:text-xl text-gray-300 mb-8 max-w-lg mx-auto"
          >
            {isEn ? "The future platform for professional tools & equipment" : "منصة المستقبل للأدوات والمعدات الاحترافية"}
          </MotionP>

          <MotionButton
            whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(38,166,154,0.5)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFounders(true)}
            className="px-6 py-3 md:px-8 md:py-4 bg-transparent border-2 border-medical-400 text-medical-400 hover:bg-medical-400 hover:text-black font-bold rounded-full shadow-[0_0_15px_rgba(38,166,154,0.3)] text-sm md:text-lg flex items-center gap-2 mx-auto transition-all"
          >
            <Cpu size={18} className="md:w-5 md:h-5" />
            {isEn ? "Meet the Founders" : "القائمون على الموقع"}
          </MotionButton>
        </div>

        <MotionDiv 
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 6 }}
          className="absolute top-4 left-4 md:top-10 md:left-10 w-16 h-16 md:w-20 md:h-20 bg-medical-400/20 rounded-full blur-xl"
        />
        <MotionDiv 
          animate={{ y: [0, 30, 0], rotate: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 7 }}
          className="absolute bottom-4 right-4 md:bottom-10 md:right-10 w-24 h-24 md:w-32 md:h-32 bg-blue-500/10 rounded-full blur-xl"
        />
      </section>

      <AnimatePresence>
        {showFounders && (
          <MotionDiv 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex items-start md:items-center justify-center p-0 md:p-4 overflow-hidden"
          >
            <button 
              onClick={() => setShowFounders(false)}
              className="absolute top-4 right-4 md:top-6 md:right-6 text-gray-400 hover:text-white z-50 bg-white/10 hover:bg-red-500/20 rounded-full p-2 transition-colors"
            >
              <X size={24} className="md:w-8 md:h-8" />
            </button>

            <div className="w-full h-full md:h-auto md:max-h-[90vh] overflow-y-auto custom-scrollbar flex items-start md:items-center justify-center">
              
              <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-3 items-center gap-8 md:gap-0 p-4 pt-24 md:p-12">
                
                <div className="flex flex-col gap-8 order-2 md:order-1 w-full">
                    <div className="flex items-center justify-center md:justify-end group w-full">
                        <div className="bg-black/80 border border-green-500 p-6 rounded-2xl shadow-[0_0_20px_rgba(34,197,94,0.3)] w-full md:w-80 relative overflow-hidden transition-all group-hover:shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-bl-full -mr-10 -mt-10 animate-pulse"></div>
                            <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-2"><User size={14} className="text-green-500"/> FOUNDER</h3>
                            <div className="text-xl md:text-2xl font-bold text-white">{isEn ? founder.name.en : founder.name.ar}</div>
                        </div>
                        <div className="hidden md:flex items-center w-16 h-[2px] bg-green-500 shadow-[0_0_15px_#22c55e] relative origin-right">
                             <div className="absolute right-0 w-3 h-3 bg-green-500 rounded-full shadow-[0_0_20px_#22c55e] animate-pulse"></div>
                        </div>
                    </div>

                    <div className="flex items-center justify-center md:justify-end group w-full">
                        <div className="bg-black/80 border border-green-500 p-6 rounded-2xl shadow-[0_0_20px_rgba(34,197,94,0.3)] w-full md:w-80 relative overflow-hidden transition-all group-hover:shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                             <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/10 rounded-bl-full -mr-10 -mt-10 animate-pulse"></div>
                            <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-2"><Calendar size={14} className="text-green-500"/> AGE</h3>
                            <div className="text-xl font-bold text-white">{isEn ? founder.birth.en : founder.birth.ar}</div>
                        </div>
                         <div className="hidden md:flex items-center w-24 h-[2px] bg-green-500 shadow-[0_0_15px_#22c55e] relative origin-right">
                             <div className="absolute right-0 w-3 h-3 bg-green-500 rounded-full shadow-[0_0_20px_#22c55e] animate-pulse"></div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center order-1 md:order-2 py-4 md:py-0 w-full">
                    <MotionDiv 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", duration: 1.2 }}
                        className="relative w-40 h-40 md:w-64 md:h-64 lg:w-80 lg:h-80 rounded-full border-4 border-white/10 bg-black overflow-hidden shadow-[0_0_60px_rgba(34,197,94,0.4)] z-20"
                    >
                        <div className="absolute inset-0 border-2 border-green-500/50 rounded-full animate-ping opacity-20"></div>
                        <div className="absolute inset-4 border border-dashed border-white/30 rounded-full animate-spin-slow"></div>
                        
                        <img src={founder.image} alt="Founder" className="w-full h-full object-cover" />
                        
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/20 to-transparent h-[20%] w-full animate-scan pointer-events-none"></div>
                    </MotionDiv>
                </div>

                <div className="flex flex-col gap-8 order-3 w-full">
                     <div className="flex items-center justify-center md:justify-start group w-full">
                        <div className="hidden md:flex items-center w-24 h-[2px] bg-green-500 shadow-[0_0_15px_#22c55e] relative origin-left">
                             <div className="absolute left-0 w-3 h-3 bg-green-500 rounded-full shadow-[0_0_20px_#22c55e] animate-pulse"></div>
                        </div>
                        <div className="bg-black/80 border border-green-500 p-6 rounded-2xl shadow-[0_0_20px_rgba(34,197,94,0.3)] w-full md:w-80 relative overflow-hidden transition-all group-hover:shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                            <div className="absolute top-0 left-0 w-20 h-20 bg-green-500/10 rounded-br-full -ml-10 -mt-10 animate-pulse"></div>
                            <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-2"><Code size={14} className="text-green-500"/> EDUCATION</h3>
                            <div className="text-lg font-bold text-white leading-tight">{isEn ? founder.edu.en : founder.edu.ar}</div>
                        </div>
                    </div>

                    <div className="flex items-center justify-center md:justify-start group w-full">
                         <div className="hidden md:flex items-center w-16 h-[2px] bg-green-500 shadow-[0_0_15px_#22c55e] relative origin-left">
                             <div className="absolute left-0 w-3 h-3 bg-green-500 rounded-full shadow-[0_0_20px_#22c55e] animate-pulse"></div>
                        </div>
                        <div className="bg-black/80 border border-green-500 p-6 rounded-2xl shadow-[0_0_20px_rgba(34,197,94,0.3)] w-full md:w-80 relative overflow-hidden transition-all group-hover:shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                             <div className="absolute top-0 left-0 w-20 h-20 bg-green-500/10 rounded-br-full -ml-10 -mt-10 animate-pulse"></div>
                            <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-1 flex items-center gap-2"><Users size={14} className="text-green-500"/> TEAM</h3>
                            <div className="text-lg font-bold text-white">{isEn ? founder.desc.en : founder.desc.ar}</div>
                        </div>
                    </div>
                </div>

              </div>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>
    </>
  );
};
