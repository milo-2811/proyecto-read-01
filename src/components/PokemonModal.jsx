import { useState } from 'react';
import axios from 'axios';
import { typeColors, typeTranslations } from '../constants/types';

/**
 * Componente modal reutilizable que muestra información detallada
 * de un Pokémon, incluyendo habilidades consultadas dinámicamente
 * desde la PokéAPI.
 *
 */

const PokemonModal = ({ poke, onClose }) => {
  const [effect, setEffect] = useState('');
  const [loadingEffect, setLoadingEffect] = useState(false);
  const [activeAbility, setActiveAbility] = useState(null);

  const fetchEffect = async (ability) => {
    setActiveAbility(ability.name);
    setLoadingEffect(true);
    try {
      const { data } = await axios.get(ability.url);
      const entryEs = data.effect_entries.find(e => e.language.name === 'es');
      const entryEn = data.effect_entries.find(e => e.language.name === 'en');
      const entry = entryEs || entryEn;
      setEffect(entry ? entry.effect : 'Sin descripción disponible.');
    } catch {
      setEffect('Error al cargar la descripción.');
    } finally {
      setLoadingEffect(false);
    }
  };

  const sprite =
    poke.sprites?.other?.['official-artwork']?.front_default ||
    poke.sprites?.front_default;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ backgroundColor: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-md max-h-[92dvh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5 flex justify-between items-center sticky top-0 z-10">
          <div>
            <span className="text-blue-200 text-sm font-mono">#{String(poke.id).padStart(3, '0')}</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white capitalize">{poke.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="bg-white text-blue-700 rounded-full w-9 h-9 flex items-center justify-center font-bold text-lg hover:bg-blue-50 transition-colors cursor-pointer flex-shrink-0"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex items-center gap-4">
            <div className="bg-slate-100 rounded-2xl p-3 flex-shrink-0">
              <img src={sprite} alt={poke.name} className="w-24 h-24 sm:w-28 sm:h-28 object-contain" />
            </div>
            <div className="space-y-3 min-w-0">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Tipo</p>
                <div className="flex flex-wrap gap-1.5">
                  {poke.types.map(t => (
                    <span
                      key={t.type.name}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${typeColors[t.type.name] || 'bg-slate-100 text-slate-600 border-slate-200'}`}
                    >
                      {typeTranslations[t.type.name] || t.type.name}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Peso</p>
                <p className="text-slate-800 font-bold text-lg">{poke.weight / 10} kg</p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
              Habilidades —{' '}
              <span className="text-blue-500 normal-case font-medium">haz clic para ver el efecto</span>
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {poke.abilities.map(a => (
                <button
                  key={a.ability.name}
                  onClick={() => fetchEffect(a.ability)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95 border-2 ${
                    activeAbility === a.ability.name
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:text-blue-600'
                  }`}
                >
                  {a.ability.name.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
            <div className="min-h-20 p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-center">
              {loadingEffect ? (
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              ) : effect ? (
                <p className="text-blue-800 text-sm leading-relaxed">{effect}</p>
              ) : (
                <p className="text-blue-300 text-xs font-bold uppercase tracking-widest text-center">
                  Toca una habilidad para ver su efecto
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-center sm:hidden pt-1 pb-2">
            <div className="w-10 h-1 bg-slate-200 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PokemonModal;