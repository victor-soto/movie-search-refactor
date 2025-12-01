import { useQuery, useMutation, useQueryClient, UseQueryResult, UseMutationResult } from '@tanstack/react-query';
import { movieApi } from '@/lib/api';
import { FavoriteMovie, FavoritesResponse, SearchMoviesResponse } from '@/types/movie';

// BUG: Missing proper TypeScript types
export const useSearchMovies = (query: string, page: number = 1, enabled: boolean = false): UseQueryResult<SearchMoviesResponse> => {
  return useQuery({
    queryKey: ['movies', 'search', query, page],
    queryFn: () => movieApi.searchMovies(query, page),
    enabled: enabled && query.length > 0,
  });
};

export const useFavorites = (page: number = 1): UseQueryResult<FavoritesResponse> => {
  return useQuery({
    queryKey: ['movies', 'favorites', page],
    queryFn: () => movieApi.getFavorites(page),
    // BUG: No error handling - will crash on 404
    // BUG: Should handle empty favorites gracefully
    // BUG: No retry logic - if backend throws 404 for empty list, query fails permanently
    // BUG: Query doesn't refetch when favorites are added/removed from other components
  });
};

export const useAddToFavorites = (): UseMutationResult<void, unknown, FavoriteMovie> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: movieApi.addToFavorites,
    onSuccess: () => {
      // Invalidate only favorites queries (all pages)
      queryClient.invalidateQueries({
        queryKey: ['movies', 'favorites'],
      });

      // Invalidate only active search queries (not all cached searches)
      queryClient.invalidateQueries({
        queryKey: ['movies', 'search'],
        refetchType: 'active', // Only refetch queries currently mounted/visible
      });
    },
  });
};

export const useRemoveFromFavorites = (): UseMutationResult<void, unknown, string> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: movieApi.removeFromFavorites,
    onSuccess: () => {
      // Invalidate only favorites queries (all pages)
      queryClient.invalidateQueries({
        queryKey: ['movies', 'favorites'],
      });

      // Invalidate only active search queries (not all cached searches)
      queryClient.invalidateQueries({
        queryKey: ['movies', 'search'],
        refetchType: 'active', // Only refetch queries currently mounted/visible
      });
    },
  });
};

