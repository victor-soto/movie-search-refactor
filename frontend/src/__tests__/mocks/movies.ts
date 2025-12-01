import { FavoriteMovie, SearchMoviesResponse, FavoritesResponse } from '@/types/movie'

export const mockMovie: FavoriteMovie = {
  imdbID: 'tt0111161',
  title: 'The Shawshank Redemption',
  year: '1994',
  poster: 'https://example.com/poster.jpg',
  isFavorite: false,
}

export const mockFavoriteMovie: FavoriteMovie = {
  ...mockMovie,
  isFavorite: true,
}

export const mockSearchResponse: SearchMoviesResponse = {
  data: {
    movies: [mockMovie],
    count: 1,
    totalResults: '1',
    totalPages: 1,
  },
}

export const mockFavoritesResponse: FavoritesResponse = {
  data: {
    favorites: [mockMovie],
    count: 1,
    totalResults: '1',
    currentPage: 1,
    totalPages: 1,
  },
}
