import { Test, TestingModule } from "@nestjs/testing";
import { ConfigService } from "@nestjs/config";
import { MoviesService } from "./movies.service";
import { FavoritesService } from "../favorites.service";
import axios from "axios";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("MoviesService", () => {
  let service: MoviesService;
  let configService: ConfigService;
  let favoritesService: FavoritesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === "OMDB_API_URL") return "http://test.api";
              if (key === "OMDB_API_KEY") return "test-key";
              return null;
            }),
          },
        },
        {
          provide: FavoritesService,
          useValue: {
            findFavoriteByImdbID: jest.fn(() => false),
          },
        },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
    configService = module.get<ConfigService>(ConfigService);
    favoritesService = module.get<FavoritesService>(FavoritesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("searchMovies", () => {
    it("should return movies and totalResults on success", async () => {
      const mockResponse = {
        data: {
          Response: "True",
          Search: [
            {
              Title: "Test Movie",
              imdbID: "tt1234567",
              Year: "2020",
              Poster: "http://test.com/poster.jpg",
            },
          ],
          totalResults: "1",
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.searchMovies("test", 1);

      expect(result).toEqual({
        movies: mockResponse.data.Search,
        totalResults: "1",
      });
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining("s=test"),
      );
    });

    it("should return empty array when no results found", async () => {
      const mockResponse = {
        data: {
          Response: "False",
          Error: "Movie not found!",
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.searchMovies("nonexistent", 1);

      expect(result).toEqual({
        movies: [],
        totalResults: "0",
      });
    });

    it("should encode special characters in search query", async () => {
      const mockResponse = {
        data: {
          Response: "True",
          Search: [],
          totalResults: "0",
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      await service.searchMovies("test&special", 1);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining("test%26special"),
      );
    });
  });

  describe("getMovieByTitle", () => {
    it("should return formatted movies with favorite status", async () => {
      const mockResponse = {
        data: {
          Response: "True",
          Search: [
            {
              Title: "Test Movie",
              imdbID: "tt1234567",
              Year: "2020",
              Poster: "http://test.com/poster.jpg",
            },
          ],
          totalResults: "10",
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);
      jest.spyOn(favoritesService, "findFavoriteByImdbID").mockReturnValue(true);

      const result = await service.getMovieByTitle("test", 1);

      expect(result.data.movies).toHaveLength(1);
      expect(result.data.movies[0]).toEqual({
        title: "Test Movie",
        imdbID: "tt1234567",
        year: "2020",
        poster: "http://test.com/poster.jpg",
        isFavorite: true,
      });
      expect(result.data.totalPages).toBe(1);
    });

    it("should calculate total pages correctly", async () => {
      const mockResponse = {
        data: {
          Response: "True",
          Search: Array(10).fill({
            Title: "Test",
            imdbID: "tt123",
            Year: "2020",
            Poster: "http://test.com/poster.jpg",
          }),
          totalResults: "25",
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.getMovieByTitle("test", 1);

      expect(result.data.totalPages).toBe(3); // 25/10 = 3 pages
    });

    it("should mark movies as favorites correctly", async () => {
      const mockResponse = {
        data: {
          Response: "True",
          Search: [
            {
              Title: "Favorite Movie",
              imdbID: "tt1111111",
              Year: "2020",
              Poster: "http://test.com/poster1.jpg",
            },
            {
              Title: "Non-Favorite Movie",
              imdbID: "tt2222222",
              Year: "2021",
              Poster: "http://test.com/poster2.jpg",
            },
          ],
          totalResults: "2",
        },
      };

      mockedAxios.get.mockResolvedValue(mockResponse);
      jest
        .spyOn(favoritesService, "findFavoriteByImdbID")
        .mockImplementation((id) => id === "tt1111111");

      const result = await service.getMovieByTitle("test", 1);

      expect(result.data.movies[0].isFavorite).toBe(true);
      expect(result.data.movies[1].isFavorite).toBe(false);
    });
  });
});
