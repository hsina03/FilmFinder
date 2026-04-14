import React, { useState, useCallback } from 'react';
import { Curtains } from './components/Curtains';
import { FilmStripDecoration } from './components/FilmStripDecoration';
import { MovieCard } from './components/MovieCard';
import { getRecommendations } from './services/geminiService';
import { MovieRecommendation, RecommendationCount } from './types';
import { Clapperboard, Film, Ticket, Search, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [favoriteMovie, setFavoriteMovie] = useState('');
  const [count, setCount] = useState<RecommendationCount>(5);
  const [recommendations, setRecommendations] = useState<MovieRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!favoriteMovie.trim()) return;

    setLoading(true);
    setError('');
    setHasSearched(true);
    setRecommendations([]);

    try {
      const results = await getRecommendations(favoriteMovie, count);
      setRecommendations(results);
    } catch (err) {
      setError('Hubo un error en la sala de proyección. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [favoriteMovie, count]);

  const resetSearch = () => {
    setHasSearched(false);
    setFavoriteMovie('');
    setRecommendations([]);
    setError('');
  };

  return (
    <div className="min-h-screen relative bg-[#0a0a0a] text-white overflow-x-hidden">
      <Curtains />

      {/* Main Stage Area */}
      <div className="relative z-20 container mx-auto px-4 py-8 md:py-12 max-w-6xl min-h-screen flex flex-col">
        
        {/* Header / Marquee */}
        <header className="text-center mb-12 pt-12 relative">
          <div className="inline-block border-4 border-[#d4af37] p-2 bg-black shadow-[0_0_30px_rgba(212,175,55,0.3)] rounded-lg">
            <div className="border-2 border-dashed border-[#d4af37]/50 p-6 bg-[#1a0505]">
                <h1 className="text-4xl md:text-6xl text-[#d4af37] font-bold uppercase tracking-widest drop-shadow-lg flex items-center justify-center gap-4">
                    <Clapperboard size={48} />
                    Film Finder
                    <Film size={48} />
                </h1>
                <p className="text-[#e5e5e5] mt-2 text-lg serif-text italic">
                  "Descubre tu próxima obra maestra"
                </p>
            </div>
          </div>
        </header>

        {/* Search Interface */}
        {!hasSearched || loading ? (
          <div className="max-w-2xl mx-auto w-full bg-black/80 backdrop-blur-sm border border-[#d4af37]/30 p-8 rounded-lg shadow-2xl transition-all duration-500 transform">
             <h2 className="text-2xl text-[#d4af37] mb-6 text-center cinema-font flex items-center justify-center gap-2">
                <Ticket /> Taquilla
             </h2>
             
             <form onSubmit={handleSearch} className="space-y-6">
               <div>
                 <label htmlFor="movie" className="block text-[#d4af37] text-sm font-bold mb-2 uppercase tracking-wider">
                   Película Favorita <span className="text-xs text-gray-400 normal-case ml-1 font-normal">(Ingresa el título en inglés)</span>
                 </label>
                 <input
                   id="movie"
                   type="text"
                   value={favoriteMovie}
                   onChange={(e) => setFavoriteMovie(e.target.value)}
                   placeholder="Ej. The Godfather, Inception..."
                   className="w-full bg-[#1a1a1a] border-2 border-[#333] focus:border-[#d4af37] text-white text-xl p-4 rounded outline-none transition-colors font-serif placeholder-gray-600"
                 />
               </div>

               <div>
                  <label className="block text-[#d4af37] text-sm font-bold mb-2 uppercase tracking-wider">
                    Cantidad de Rollos (Recomendaciones)
                  </label>
                  <div className="grid grid-cols-4 gap-4">
                    {[5, 10, 15, 20].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCount(num as RecommendationCount)}
                        className={`py-3 rounded font-bold border-2 transition-all ${
                          count === num 
                            ? 'bg-[#d4af37] text-black border-[#d4af37]' 
                            : 'bg-transparent text-[#888] border-[#333] hover:border-[#d4af37]/50 hover:text-white'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
               </div>

               <div className="pt-4">
                 <button
                    type="submit"
                    disabled={!favoriteMovie || loading}
                    className="w-full bg-gradient-to-b from-[#881313] to-[#5e0505] text-[#d4af37] font-bold text-xl py-4 rounded border-2 border-[#d4af37] hover:from-[#a31616] hover:to-[#7f0909] transition-all uppercase tracking-widest shadow-[0_0_20px_rgba(136,19,19,0.5)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                 >
                    {loading ? (
                        <>
                          <Loader2 className="animate-spin" /> Proyectando...
                        </>
                    ) : (
                        <>
                          <Search /> Buscar Función
                        </>
                    )}
                 </button>
               </div>
             </form>
          </div>
        ) : null}

        {/* Results Area */}
        {hasSearched && !loading && (
            <div className="animate-fade-in-up">
                <div className="flex justify-between items-end mb-8 border-b border-[#d4af37]/30 pb-4">
                    <div>
                        <p className="text-gray-400 text-sm uppercase tracking-widest mb-1">Basado en: <span className="text-white">{favoriteMovie}</span></p>
                        <h2 className="text-3xl text-[#d4af37] cinema-font">Cartelera Recomendada</h2>
                    </div>
                    <button 
                        onClick={resetSearch}
                        className="text-sm text-[#881313] hover:text-[#d4af37] underline font-bold uppercase tracking-wider transition-colors"
                    >
                        Nueva Búsqueda
                    </button>
                </div>

                {error ? (
                    <div className="bg-red-900/20 border border-red-800 text-red-200 p-6 rounded text-center">
                        <p>{error}</p>
                        <button onClick={() => handleSearch({ preventDefault: () => {} } as React.FormEvent)} className="mt-4 underline">Reintentar</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
                        {recommendations.map((movie, index) => (
                            <MovieCard key={index} movie={movie} index={index} />
                        ))}
                    </div>
                )}
            </div>
        )}

        {/* Footer Decor */}
        <div className="mt-auto pt-12 flex justify-center opacity-50">
            <FilmStripDecoration />
        </div>
      </div>
    </div>
  );
};

export default App;