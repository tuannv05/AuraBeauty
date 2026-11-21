import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const ACTS = [
  { id: 'act-01', num: '01', title: 'Haute Editorial & Kiệt Tác' },
  { id: 'act-02', num: '02', title: 'Beauty-Tech Suite AR' },
  { id: 'act-03', num: '03', title: 'Private Collection Gala' },
  { id: 'act-04', num: '04', title: 'Bộ Sưu Tập Tuyển Chọn' },
  { id: 'act-05', num: '05', title: 'Cẩm Nang Skincare Y Khoa' }
];

export default function PresentationDeckNavigator() {
  const [activeAct, setActiveAct] = useState('act-01');
  const [hoveredAct, setHoveredAct] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight / 3;

      for (let i = ACTS.length - 1; i >= 0; i--) {
        const el = document.getElementById(ACTS[i].id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPos >= top) {
            setActiveAct(ACTS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToAct = (actId) => {
    const el = document.getElementById(actId);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Presentation Deck Navigator"
      className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-end gap-2.5 p-2 rounded-full bg-[#FCFAF6]/90 backdrop-blur-md border border-[rgba(197,160,89,0.35)] shadow-[0_10px_30px_rgba(180,160,140,0.18)]"
    >
      {ACTS.map((act) => {
        const isActive = activeAct === act.id;
        const isHovered = hoveredAct === act.id;

        return (
          <div
            key={act.id}
            className="relative flex items-center justify-end"
            onMouseEnter={() => setHoveredAct(act.id)}
            onMouseLeave={() => setHoveredAct(null)}
          >
            {/* Tooltip on hover */}
            <AnimatePresence>
              {(isHovered || (isActive && hoveredAct !== null)) && (
                <motion.div
                  initial={{ opacity: 0, x: 10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 6, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="pointer-events-none absolute right-10 whitespace-nowrap rounded-xl bg-slate-900/95 px-3 py-1.5 text-[11px] font-bold text-white shadow-xl backdrop-blur-md border border-slate-700/60"
                >
                  <span className="text-[#F7D560] font-black mr-1.5">ACT {act.num}</span>
                  {act.title}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stepper Dot Button */}
            <button
              type="button"
              onClick={() => scrollToAct(act.id)}
              aria-label={`Chuyển đến ${act.title}`}
              className={`group flex items-center justify-center transition-all duration-300 rounded-full ${
                isActive ? 'h-8 px-2.5 bg-gradient-to-r from-[#1C1815] to-[#2D2622] text-[#FCFAF6] font-bold shadow-md' : 'h-6 w-6 bg-[#EDE5D8] hover:bg-[#C5A059] hover:scale-110'
              }`}
            >
              {isActive ? (
                <span className="flex items-center gap-1 text-[10px] font-extrabold tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37] animate-pulse" />
                  {act.num}
                </span>
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[#756B61] group-hover:bg-[#1C1815] transition-colors" />
              )}
            </button>
          </div>
        );
      })}
    </nav>
  );
}
