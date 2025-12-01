import { SearchMoviesResponse, FavoritesResponse, ImdbID, ImdbIDSchema, FavoriteMovie, FavoriteMovieSchema } from '@/types/movie';

// BUG: Hardcoded API URL, should use env var
const API_BASE_URL = 'http://localhost:3001/movies';

export const movieApi = {
  searchMovies: async (query: string, page: number = 1): Promise<SearchMoviesResponse> => {
    // BUG: No input validation
    // BUG: No error handling for network errors
    // BUG: Missing encodeURIComponent - will break with special characters
    if (!query) {
      throw new Error('Query is required');
    }
    if (page <= 0) {
      throw new Error('Page must be greater than 0');
    }

    const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}&page=${page}`);

    if (!response.ok) {
      throw new Error('Failed to search movies');
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
    // BUG: Backend returns HttpException object when there's an error, not {error: ...}
    // This check will never catch backend errors properly
    
    // BUG: If backend returns error (HttpException object), it's returned as data
    // No check for response.status or response.ok
  },

  getFavorites: async (page: number = 1): Promise<FavoritesResponse> => {
    // BUG: No error handling
    const response = await fetch(`${API_BASE_URL}/favorites/list?page=${page}`);
    
    // BUG: Doesn't handle 404 properly - will crash
    if (!response.ok) {
      throw new Error('Failed to get favorites');
    }
    
    return response.json();
  },

  addToFavorites: async (movie: FavoriteMovie): Promise<void> => {
    if (!FavoriteMovieSchema.safeParse(movie).success) {
      throw new Error('Movie is required');
    }

    // BUG: No validation that movie has required fields
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(movie),
    });
    
    // BUG: Backend returns HttpException object (not thrown) when movie already exists
    // This means response.status might be 200 but data contains error
    // BUG: Doesn't check response.status properly - should check response.ok
    if (response.status !== 201) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add movie to favorites');
    }
    
    // BUG: Even if status is 200, backend might return HttpException object in body
    // Should check response body for error structure
  },

  removeFromFavorites: async (imdbID: ImdbID): Promise<void> => {
    if (!ImdbIDSchema.safeParse(imdbID).success) {
      throw new Error('Invalid imdbID');
    }
    // BUG: No validation
    const response = await fetch(`${API_BASE_URL}/favorites/${imdbID}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to remove movie from favorites');
    }
  },
};

