import { movieApi } from '../api'
import { mockMovie, mockSearchResponse, mockFavoritesResponse } from '@/__tests__/mocks/movies'

// Mock fetch globally
global.fetch = jest.fn()

describe('movieApi', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('searchMovies', () => {
    it('should search movies successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSearchResponse,
      })

      const result = await movieApi.searchMovies('test', 1)

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/movies/search?q=test&page=1'
      )
      expect(result).toEqual(mockSearchResponse)
    })

    it('should encode special characters in search query', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSearchResponse,
      })

      await movieApi.searchMovies('test & movie', 1)

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/movies/search?q=test%20%26%20movie&page=1'
      )
    })

    it('should throw error when query is empty', async () => {
      await expect(movieApi.searchMovies('', 1)).rejects.toThrow('Query is required')
    })

    it('should throw error when page is zero or negative', async () => {
      await expect(movieApi.searchMovies('test', 0)).rejects.toThrow('Page must be greater than 0')
      await expect(movieApi.searchMovies('test', -1)).rejects.toThrow('Page must be greater than 0')
    })

    it('should throw error when response is not ok', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Server error' }),
      })

      await expect(movieApi.searchMovies('test', 1)).rejects.toThrow('Failed to search movies')
    })

    it('should throw error when response contains error field', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ error: 'Movie not found' }),
      })

      await expect(movieApi.searchMovies('test', 1)).rejects.toThrow('Movie not found')
    })
  })

  describe('getFavorites', () => {
    it('should get favorites successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockFavoritesResponse,
      })

      const result = await movieApi.getFavorites(1)

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/movies/favorites/list?page=1'
      )
      expect(result).toEqual(mockFavoritesResponse)
    })

    it('should throw error when response is not ok', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      })

      await expect(movieApi.getFavorites(1)).rejects.toThrow('Failed to get favorites')
    })
  })

  describe('addToFavorites', () => {
    it('should add movie to favorites successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 201,
        ok: true,
      })

      await movieApi.addToFavorites(mockMovie)

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/movies/favorites',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(mockMovie),
        }
      )
    })

    it('should throw error when movie is invalid', async () => {
      const invalidMovie = { title: 'Test' } as any

      await expect(movieApi.addToFavorites(invalidMovie)).rejects.toThrow('Movie is required')
    })

    it('should throw error when response status is not 201', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 400,
        json: async () => ({ message: 'Movie already exists' }),
      })

      await expect(movieApi.addToFavorites(mockMovie)).rejects.toThrow('Movie already exists')
    })

    it('should handle response without error message', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        status: 500,
        json: async () => ({}),
      })

      await expect(movieApi.addToFavorites(mockMovie)).rejects.toThrow('Failed to add movie to favorites')
    })
  })

  describe('removeFromFavorites', () => {
    it('should remove movie from favorites successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      })

      await movieApi.removeFromFavorites('tt0111161')

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/movies/favorites/tt0111161',
        {
          method: 'DELETE',
        }
      )
    })

    it('should throw error when imdbID is invalid', async () => {
      await expect(movieApi.removeFromFavorites('')).rejects.toThrow('Invalid imdbID')
    })

    it('should throw error when response is not ok', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      })

      await expect(movieApi.removeFromFavorites('tt0111161')).rejects.toThrow('Failed to remove movie from favorites')
    })
  })
})
