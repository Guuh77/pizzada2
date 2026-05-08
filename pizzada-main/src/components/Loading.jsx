import React, { useState, useEffect } from 'react';

const Loading = ({ message = 'ESTABELECENDO SESSÃO...' }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simula um boot industrial oscilando de 0 a 99 muito rápido
    const pInterval = setInterval(() => {
      setProgress(p => {
         const inc = Math.floor(Math.random() * 15) + 1;
         return p + inc > 99 ? 99 : p + inc;
      });
    }, 150);
    return () => clearInterval(pInterval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end p-8 lg:p-16 bg-background overflow-hidden font-sans">
      {/* Background static noise/scanlines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02] bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#fff_2px,#fff_4px)]"></div>
      
      {/* Big typography background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] select-none pointer-events-none">
        <span className="text-[25vw] font-black tracking-tighter leading-none whitespace-nowrap text-white">CARREGANDO</span>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col gap-4">
        <div className="flex justify-between items-end border-b-[8px] border-primary pb-4">
          <div className="flex flex-col">
            <span className="text-3xl sm:text-5xl lg:text-7xl font-black tracking-tighter text-text-primary uppercase break-words max-w-[90vw]">
              {message}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="h-8 flex-1 bg-card border-2 border-border-color relative overflow-hidden">
             {/* Dynamic indeterminate bar */}
             <div 
               className="absolute top-0 bottom-0 bg-primary opacity-90 transition-transform duration-[1500ms] ease-in-out w-full"
               style={{ 
                 transform: `translateX(-100%)`, 
                 animation: 'slideRight 1.5s infinite linear' 
               }}
             ></div>
             {/* Scanline over the bar */}
             <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_8px,rgba(0,0,0,0.6)_8px,rgba(0,0,0,0.6)_16px)]"></div>
          </div>
          <div className="w-8 h-8 bg-secondary animate-pulse shadow-[4px_4px_0_0_var(--color-primary)]"></div>
        </div>

        <style>{`
          @keyframes slideRight {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>
      </div>
    </div>
  );
};

export default Loading;