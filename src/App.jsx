import { useState, useEffect } from 'react';
import axios from 'axios';
import { usePokemons } from './hooks/usePokemons';
import PokemonModal from './components/PokemonModal';
import { typeColors, typeTranslations } from './constants/types';

/**
 * Componente principal de la aplicación PokéGalaxy.
 *
 * Responsable de:
 * - Gestionar la paginación de Pokémon
 * - Realizar búsquedas dinámicas en tiempo real
 * - Mostrar la lista de Pokémon obtenidos desde la PokéAPI
 * - Administrar el modal de detalles
 * - Controlar estados de carga y resultados
 *
 */

function App() {
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [allPokemonNames, setAllPokemonNames] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedPoke, setSelectedPoke] = useState(null);
  const { data, isLoading } = usePokemons(offset);

  useEffect(() => {
    axios.get('https://pokeapi.co/api/v2/pokemon?limit=100000&offset=0')
      .then(res => setAllPokemonNames(res.data.results));
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setSearchResults([]);
      return;
    }
    const matches = allPokemonNames
      .filter(p => p.name.includes(search.trim().toLowerCase()))
      .slice(0, 10);

    if (matches.length === 0) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    Promise.all(matches.map(p => axios.get(p.url).then(r => r.data)))
      .then(results => setSearchResults(results))
      .finally(() => setSearchLoading(false));
  }, [search, allPokemonNames]);

  const displayList = search.trim() ? searchResults : data?.results;
  const currentPage = Math.floor(offset / 10) + 1;

  if (isLoading && !search) return (
    <div className="flex flex-col h-screen items-center justify-center gap-4 bg-slate-50">
      <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-500 font-bold uppercase tracking-widest text-sm animate-pulse">
        Sincronizando Pokédex...
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-4xl mx-auto py-10 px-4">

        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black tracking-tight uppercase">
              PokéGalaxy <span className="text-purple-500">CH</span>
            </h1>
            <p className="text-slate-400 mt-1">La nueva generación de exploración Pokémon.</p>
          </div>
          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Buscar cualquier Pokémon..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-3 rounded-2xl bg-white border border-slate-200 shadow focus:outline-none focus:ring-2 focus:ring-blue-400 text-slate-700 font-medium"
            />
            <svg className="absolute left-3 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchLoading ? (
              <div className="absolute right-3 top-3.5 w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            ) : search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 text-lg leading-none cursor-pointer">
                ✕
              </button>
            )}
          </div>
        </header>

        <div className="bg-white rounded-3xl shadow border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Imagen</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest"># / Nombre</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-widest hidden sm:table-cell">Tipo</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {displayList?.map(poke => {
                const sprite =
                  poke.sprites?.versions?.['generation-v']?.['black-white']?.animated?.front_default ||
                  poke.sprites?.front_default;
                return (
                  <tr key={poke.id} className="hover:bg-blue-50 transition-colors group cursor-pointer" onDoubleClick={() => setSelectedPoke(poke)}>
                    <td className="px-4 py-3">
                      <div className="w-20 h-20 bg-slate-50 group-hover:bg-white rounded-2xl flex items-center justify-center shadow-sm transition-colors cursor-pointer" onClick={() => setSelectedPoke(poke)}>
                        <img src={sprite} alt={poke.name} className="w-16 h-16 object-contain group-hover:scale-110 transition-transform duration-200" />
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span className="block text-xs text-slate-400 font-mono mb-0.5">#{String(poke.id).padStart(3, '0')}</span>
                      <span className="text-xl font-bold capitalize text-slate-800">{poke.name}</span>
                    </td>
                    <td className="px-6 py-3 hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {poke.types.map(t => (
                          <span key={t.type.name} className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase border ${typeColors[t.type.name] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                            {typeTranslations[t.type.name] || t.type.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <button onClick={() => setSelectedPoke(poke)} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors active:scale-95 cursor-pointer">
                        Ver más
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {search.trim() && searchLoading && (
            <div className="py-16 flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-slate-400 text-sm font-semibold">Buscando Pokémon...</p>
            </div>
          )}
          {search.trim() && !searchLoading && searchResults.length === 0 && (
            <div className="py-20 text-center space-y-2">
              <p className="text-slate-800 font-black text-lg">Sin resultados para "{search}"</p>
              <p className="text-slate-400 text-sm">Intenta con otro nombre o parte del nombre.</p>
            </div>
          )}
        </div>

        {!search.trim() && (
          <div className="flex flex-col sm:flex-row items-center justify-between mt-8 gap-4">
            <div className="flex gap-3">
              <button disabled={offset === 0} onClick={() => setOffset(o => o - 10)} className="px-6 py-2.5 rounded-2xl font-bold border-2 border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all bg-white shadow cursor-pointer">
                ← Anterior
              </button>
              <button onClick={() => setOffset(o => o + 10)} className="px-6 py-2.5 rounded-2xl font-bold bg-slate-900 text-white hover:bg-blue-600 transition-all shadow active:scale-95 cursor-pointer">
                Siguiente →
              </button>
            </div>
            <p className="text-slate-400 font-semibold text-sm bg-white px-5 py-2.5 rounded-2xl border border-slate-100 shadow-inner">
              Página <span className="text-blue-600 font-black">{currentPage}</span> · mostrando {offset + 1}–{offset + 10}
            </p>
          </div>
        )}
      </div>

      {selectedPoke && (
        <PokemonModal poke={selectedPoke} onClose={() => setSelectedPoke(null)} />
      )}
    </div>
  );
}

export default App;