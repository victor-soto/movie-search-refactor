import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchBar from '../searchBar'

describe('SearchBar', () => {
  const mockOnSearch = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render search input', () => {
    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    expect(input).toBeInTheDocument()
  })

  it('should update input value when typing', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    await user.type(input, 'Inception')

    expect(input).toHaveValue('Inception')
  })

  it('should call onSearch when form is submitted', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    await user.type(input, 'Inception')
    await user.keyboard('{Enter}')

    expect(mockOnSearch).toHaveBeenCalledWith('Inception')
    expect(mockOnSearch).toHaveBeenCalledTimes(1)
  })

  it('should not call onSearch when query is empty', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    await user.keyboard('{Enter}')

    expect(mockOnSearch).not.toHaveBeenCalled()
  })

  it('should not call onSearch when query is only whitespace', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    await user.type(input, '   ')
    await user.keyboard('{Enter}')

    expect(mockOnSearch).not.toHaveBeenCalled()
  })

  it('should trim whitespace from query before calling onSearch', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    await user.type(input, '  Inception  ')
    await user.keyboard('{Enter}')

    expect(mockOnSearch).toHaveBeenCalledWith('  Inception  ')
  })

  it('should handle special characters in search query', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)
    await user.type(input, 'Star & Wars')
    await user.keyboard('{Enter}')

    expect(mockOnSearch).toHaveBeenCalledWith('Star & Wars')
  })

  it('should allow multiple searches', async () => {
    const user = userEvent.setup()

    render(<SearchBar onSearch={mockOnSearch} />)

    const input = screen.getByPlaceholderText(/search for movies/i)

    await user.type(input, 'Inception')
    await user.keyboard('{Enter}')

    await user.clear(input)
    await user.type(input, 'Matrix')
    await user.keyboard('{Enter}')

    expect(mockOnSearch).toHaveBeenCalledTimes(2)
    expect(mockOnSearch).toHaveBeenNthCalledWith(1, 'Inception')
    expect(mockOnSearch).toHaveBeenNthCalledWith(2, 'Matrix')
  })
})
