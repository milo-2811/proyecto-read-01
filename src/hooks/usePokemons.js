import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

/**
 * Hook personalizado encargado de obtener la lista de Pokémon
 * desde la PokéAPI utilizando React Query.
 *
 * @param {number} offset - Posición inicial para la paginación
 * @returns {object} Datos, estado de carga y errores de la consulta
 */

export const usePokemons = (offset = 0) => {
  return useQuery({
    queryKey: ['pokemons', offset],
    queryFn: async () => {
      const { data } = await axios.get(`https://pokeapi.co/api/v2/pokemon?limit=10&offset=${offset}`);
      const detailedPromises = data.results.map(p => axios.get(p.url).then(res => res.data));
      const results = await Promise.all(detailedPromises);
      return { results, total: data.count };
    }
  });
};