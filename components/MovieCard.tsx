import React from 'react';
import { MovieRecommendation } from '../types';
import { Star } from 'lucide-react';

interface MovieCardProps {
  movie: MovieRecommendation;
  index: number;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, index }) => {
  return (
    <div className="relative group">
      {/* Film Strip Container */}
      <div className="bg-black border-y-4 border-black relative py-4 overflow-hidden shadow-2xl transform transition-transform duration-300 hover:scale-105 hover:rotate-1">

        {/* Perforations Top */}
        <div className="absolute top-1 left-0 w-full flex justify-between px-1 h-4 z-10">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={`top-${i}`} className="w-6 h-3 bg-gray-800/50 rounded-sm"></div>
          ))}
        </div>

        {/* Content Area */}
        <div className="bg-[#1a1a1a] mx-2 md:mx-4 p-5 border-2 border-[#d4af37] rounded-sm min-h-[280px] flex flex-col relative mt-2 mb-2">
          <div className="absolute top-0 left-0 bg-[#d4af37] text-black font-bold px-2 py-1 font-mono text-xs z-10">
            #{index + 1}
          </div>

          <h3 className="text-2xl text-[#d4af37] font-bold mb-2 cinema-font border-b border-[#d4af37]/30 pb-2">
            {movie.titulo}
          </h3>

          <div className="flex flex-wrap gap-2 text-xs font-mono text-gray-400 mb-4">
            <span className="bg-gray-800 px-2 py-1 rounded text-[#e5e5e5]">{movie.anio}</span>
            <span className="bg-gray-800 px-2 py-1 rounded text-[#e5e5e5]">{movie.duracion}</span>
            {/* AQUI ESTA LA ESTRELLA Y CALIFICACION */}
            <span className="bg-gray-800 px-2 py-1 rounded text-[#ffd700] flex items-center gap-1 border border-[#ffd700]/30">
              <Star size={12} fill="#ffd700" /> {movie.calificacion}
            </span>
            <span className="bg-gray-800 px-2 py-1 rounded text-[#e5e5e5]">{movie.pais}</span>
          </div>

          <p className="text-gray-300 serif-text text-sm italic leading-relaxed flex-grow">
            "{movie.sinopsis}"
          </p>

          <div className="mt-4 text-right text-xs uppercase tracking-widest text-[#888]">
            Idioma: <span className="text-white">{movie.idioma}</span>
          </div>
        </div>

        {/* Perforations Bottom */}
        <div className="absolute bottom-1 left-0 w-full flex justify-between px-1 h-4 z-10">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={`bot-${i}`} className="w-6 h-3 bg-gray-800/50 rounded-sm"></div>
          ))}
        </div>
      </div>
    </div>
  );
};