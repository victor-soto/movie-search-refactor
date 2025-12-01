import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MovieCard from '../MovieCard'
import { mockMovie, mockFavoriteMovie } from '@/__tests__/mocks/movies'

describe('MovieCard', () => {
  const mockToggleFavorite = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render movie information', () => {
    render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    expect(screen.getByText(mockMovie.title)).toBeInTheDocument()
    expect(screen.getByText(mockMovie.year)).toBeInTheDocument()
  })

  it('should render favorite button with correct state', () => {
    render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const favoriteButton = screen.getByRole('button', { name: /add to favorites/i })
    expect(favoriteButton).toBeInTheDocument()
    expect(favoriteButton).not.toHaveClass('bg-red-500')
  })

  it('should render as favorite when isFavorite is true', () => {
    render(
      <MovieCard
        movie={mockFavoriteMovie}
        isFavorite={true}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const favoriteButton = screen.getByRole('button', { name: /remove from favorites/i })
    expect(favoriteButton).toBeInTheDocument()
    expect(favoriteButton).toHaveClass('bg-red-500')
  })

  it('should call onToggleFavorite when favorite button is clicked', async () => {
    const user = userEvent.setup()

    render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const favoriteButton = screen.getByRole('button', { name: /add to favorites/i })
    await user.click(favoriteButton)

    expect(mockToggleFavorite).toHaveBeenCalledWith(mockMovie)
    expect(mockToggleFavorite).toHaveBeenCalledTimes(1)
  })

  it('should disable favorite button when loading', () => {
    render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        isLoading={true}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const favoriteButton = screen.getByRole('button')
    expect(favoriteButton).toBeDisabled()
    expect(favoriteButton).toHaveClass('cursor-not-allowed')
  })

  it('should show loading spinner when isLoading is true', () => {
    render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        isLoading={true}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const spinner = screen.getByRole('button').querySelector('.animate-spin')
    expect(spinner).toBeInTheDocument()
  })

  it('should render placeholder when poster is "N/A"', () => {
    const movieWithoutPoster = { ...mockMovie, poster: 'N/A' }

    render(
      <MovieCard
        movie={movieWithoutPoster}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    expect(screen.getByText('No Image')).toBeInTheDocument()
  })

  it('should render placeholder when poster is empty', () => {
    const movieWithoutPoster = { ...mockMovie, poster: '' }

    render(
      <MovieCard
        movie={movieWithoutPoster}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    expect(screen.getByText('No Image')).toBeInTheDocument()
  })

  it('should render image when valid poster URL is provided', () => {
    render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const image = screen.getByAltText(mockMovie.title)
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', mockMovie.poster)
  })

  it('should show placeholder on image load error', async () => {
    const { rerender } = render(
      <MovieCard
        movie={mockMovie}
        isFavorite={false}
        onToggleFavorite={mockToggleFavorite}
      />
    )

    const image = screen.getByAltText(mockMovie.title)

    // Simulate image error - wrap in waitFor to handle React state updates
    await waitFor(async () => {
      const errorEvent = new Event('error', { bubbles: true })
      image.dispatchEvent(errorEvent)
    })

    await waitFor(() => {
      expect(screen.getByText('No Image')).toBeInTheDocument()
    })
  })
})
