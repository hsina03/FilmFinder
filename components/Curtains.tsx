import React from 'react';

export const Curtains: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Left Curtain */}
      <div className="absolute top-0 left-0 w-[15%] md:w-[10%] h-full bg-gradient-to-r from-[#2a0202] via-[#5e0505] to-[#2a0202] shadow-2xl transform origin-top-left">
        <div className="w-full h-full border-r-4 border-[#ffdb58]/20"></div>
      </div>
      
      {/* Right Curtain */}
      <div className="absolute top-0 right-0 w-[15%] md:w-[10%] h-full bg-gradient-to-l from-[#2a0202] via-[#5e0505] to-[#2a0202] shadow-2xl transform origin-top-right">
        <div className="w-full h-full border-l-4 border-[#ffdb58]/20"></div>
      </div>

      {/* Top Valance (Bambalinón) */}
      <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-[#4a0404] to-[#7f0909] rounded-b-[50%] scale-x-150 shadow-xl z-10 border-b-4 border-[#d4af37]">
        <div className="absolute bottom-2 w-full flex justify-center space-x-12">
            {/* Gold tassels decorative */}
             <div className="w-4 h-4 rounded-full bg-[#d4af37] shadow-lg"></div>
             <div className="w-4 h-4 rounded-full bg-[#d4af37] shadow-lg"></div>
             <div className="w-4 h-4 rounded-full bg-[#d4af37] shadow-lg"></div>
        </div>
      </div>
    </div>
  );
};