import React from 'react';

export const FilmStripDecoration: React.FC<{ vertical?: boolean }> = ({ vertical = false }) => {
  if (vertical) {
    return (
      <div className="h-full w-8 bg-black border-l-2 border-r-2 border-gray-800 flex flex-col justify-between py-2 select-none opacity-50 md:opacity-100">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="w-4 h-6 bg-white rounded-sm mx-auto my-2 opacity-80 shadow-[0_0_5px_rgba(255,255,255,0.5)]"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full h-8 bg-black border-t-2 border-b-2 border-gray-800 flex justify-between px-2 select-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i} className="h-4 w-6 bg-white rounded-sm my-auto mx-2 opacity-80 shadow-[0_0_5px_rgba(255,255,255,0.5)]"></div>
      ))}
    </div>
  );
};