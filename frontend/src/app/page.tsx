'use client';

import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { useSearchMovies, useAddToFavorites, useRemoveFromFavorites } from '@/hooks/useMovies';
import { FavoriteMovie } from '@/types/movie';
import { ITEMS_PER_PAGE } from '@/constants/pagination';
import SearchBar from '@/components/searchBar';
import MovieCard from '@/components/MovieCard';
import Pagination from '@/components/pagination';


export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingMovieId, setPendingMovieId] = useState<string | null>(null);

  const { data: searchResults, isLoading, error } = useSearchMovies(searchQuery, currentPage, searchEnabled);
  const addToFavorites = useAddToFavorites();
  const removeFromFavorites = useRemoveFromFavorites();

  // Memoize totalPages calculation to avoid recalculating on every render
  const totalPages = useMemo(() => {
    if (!searchResults?.data.totalResults) return 0;
    return Math.ceil(parseInt(searchResults.data.totalResults) / ITEMS_PER_PAGE);
  }, [searchResults?.data.totalResults]);

  // Derive UI states from search results
  const hasMovies = useMemo(() => {
    return searchResults?.data.movies && searchResults.data.movies.length > 0;
  }, [searchResults]);

  const showInitialState = useMemo(() => {
    return !isLoading && !error && !hasMovies && !searchQuery;
  }, [isLoading, error, hasMovies, searchQuery]);

  const showNoResults = useMemo(() => {
    return !isLoading && !error && !hasMovies && searchQuery;
  }, [isLoading, error, hasMovies, searchQuery]);

  const showResults = useMemo(() => {
    return !isLoading && !error && hasMovies;
  }, [isLoading, error, hasMovies]);

  const handleSearch = (query: string) => {
    if (query.trim() === "") return;
    // BUG: No validation
    setSearchQuery(query);
    setSearchEnabled(true);
    setCurrentPage(1); 
  };

  const handleToggleFavorite = async (movie: FavoriteMovie): Promise<void> => {
    // Prevent multiple simultaneous requests for the same movie
    if (pendingMovieId === movie.imdbID) return;

    try {
      setPendingMovieId(movie.imdbID);

      if (movie?.isFavorite || false) {
        await removeFromFavorites.mutateAsync(movie.imdbID);
        toast.success('Removed from favorites', {
          description: `${movie.title} has been removed from your favorites`,
        });
      } else {
        await addToFavorites.mutateAsync(movie);
        toast.success('Added to favorites', {
          description: `${movie.title} has been added to your favorites`,
        });
      }
    } catch (error) {
      console.error('Failed to update favorites:', error);
      toast.error('Failed to update favorites', {
        description: error instanceof Error ? error.message : 'Please try again later',
      });
    } finally {
      setPendingMovieId(null);
    }
  };

  const handlePageChange = (page: number) => {
    // BUG: No validation
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // BUG: Using window directly, should check if in browser
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } 
  };


  return (
    <div className="min-h-screen bg-gradient-hero">
    <div className="container mx-auto px-4 py-8">
      <div className="mb-12">
        <div className="flex items-center justify-center gap-3 mb-6">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text">
            Movie Finder
          </h1>
        </div>
        <SearchBar onSearch={handleSearch} />
      </div>

      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary border-r-transparent" />
          <p className="mt-4 text-muted-foreground">Searching for movies...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <svg className="h-12 w-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 className="text-lg font-semibold text-red-900 mb-2">Search Failed</h3>
            <p className="text-red-700 mb-4">
              {error instanceof Error ? error.message : 'Unable to search movies. Please try again.'}
            </p>
            <button
              onClick={() => handleSearch(searchQuery)}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {showInitialState && (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">Start Your Search</h2>
          <p className="text-muted-foreground">
            Search for your favorite movies and add them to your favorites
          </p>
        </div>
      )}

      {showNoResults && (
        <div className="text-center py-12">
          <p className="text-xl text-muted-foreground">
            No movies found for &quot;{searchQuery}&quot;
          </p>
        </div>
      )}

      {showResults && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {searchResults?.data.movies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
                isFavorite={movie.isFavorite ?? false}
                isLoading={pendingMovieId === movie.imdbID}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  </div>
);
}

