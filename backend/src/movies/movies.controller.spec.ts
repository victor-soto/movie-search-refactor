import { Test, TestingModule } from "@nestjs/testing";
import { MoviesController } from "./movies.controller";
import { MoviesService } from "./movies.service";
import { FavoritesService } from "../favorites.service";
import { FavoriteMovieDto } from "./dto/movie.dto";

describe("MoviesController", () => {
  let controller: MoviesController;
  let moviesService: MoviesService;
  let favoritesService: FavoritesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [
        {
          provide: MoviesService,
          useValue: {
            getMovieByTitle: jest.fn(),
          },
        },
        {
          provide: FavoritesService,
          useValue: {
            addFavorites: jest.fn(),
            removeFavorites: jest.fn(),
            getFavorites: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<MoviesController>(MoviesController);
    moviesService = module.get<MoviesService>(MoviesService);
    favoritesService = module.get<FavoritesService>(FavoritesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("searchMovies", () => {
    it("should call moviesService.getMovieByTitle with correct params", async () => {
      const mockResult = {
        data: {
          movies: [],
          count: 0,
          totalResults: "0",
          totalPages: 0,
        },
      };

      jest.spyOn(moviesService, "getMovieByTitle").mockResolvedValue(mockResult);

      const result = await controller.searchMovies({ q: "test", page: 1 });

      expect(moviesService.getMovieByTitle).toHaveBeenCalledWith("test", 1);
      expect(result).toEqual(mockResult);
    });

    it("should handle search with different page numbers", async () => {
      const mockResult = {
        data: {
          movies: [],
          count: 0,
          totalResults: "0",
          totalPages: 0,
        },
      };

      jest.spyOn(moviesService, "getMovieByTitle").mockResolvedValue(mockResult);

      await controller.searchMovies({ q: "batman", page: 3 });

      expect(moviesService.getMovieByTitle).toHaveBeenCalledWith("batman", 3);
    });
  });

  describe("addToFavorites", () => {
    it("should call favoritesService.addFavorites with movie data", async () => {
      const newFavorite: FavoriteMovieDto = {
        title: "Test Movie",
        imdbID: "tt1234567",
        year: "2020",
        poster: "http://test.com/poster.jpg",
      };

      const mockResult = {
        data: {
          message: "Movie added to favorites",
        },
      };

      jest.spyOn(favoritesService, "addFavorites").mockResolvedValue(mockResult);

      const result = await controller.addToFavorites(newFavorite);

      expect(favoritesService.addFavorites).toHaveBeenCalledWith(newFavorite);
      expect(result).toEqual(mockResult);
    });

    it("should handle adding multiple different movies", async () => {
      const favorite1: FavoriteMovieDto = {
        title: "Movie 1",
        imdbID: "tt1111111",
        year: "2020",
        poster: "http://test.com/1.jpg",
      };

      const favorite2: FavoriteMovieDto = {
        title: "Movie 2",
        imdbID: "tt2222222",
        year: "2021",
        poster: "http://test.com/2.jpg",
      };

      jest.spyOn(favoritesService, "addFavorites").mockResolvedValue({
        data: { message: "Movie added to favorites" },
      });

      await controller.addToFavorites(favorite1);
      await controller.addToFavorites(favorite2);

      expect(favoritesService.addFavorites).toHaveBeenCalledTimes(2);
      expect(favoritesService.addFavorites).toHaveBeenCalledWith(favorite1);
      expect(favoritesService.addFavorites).toHaveBeenCalledWith(favorite2);
    });
  });

  describe("removeFromFavorites", () => {
    it("should call favoritesService.removeFavorites with imdbID", async () => {
      const imdbID = "tt1234567";
      const mockResult = {
        data: {
          message: "Movie removed from favorites",
        },
      };

      jest
        .spyOn(favoritesService, "removeFavorites")
        .mockResolvedValue(mockResult);

      const result = await controller.removeFromFavorites(imdbID);

      expect(favoritesService.removeFavorites).toHaveBeenCalledWith(imdbID);
      expect(result).toEqual(mockResult);
    });

    it("should handle removal of different movies", async () => {
      jest.spyOn(favoritesService, "removeFavorites").mockResolvedValue({
        data: { message: "Movie removed from favorites" },
      });

      await controller.removeFromFavorites("tt1111111");
      await controller.removeFromFavorites("tt2222222");

      expect(favoritesService.removeFavorites).toHaveBeenCalledTimes(2);
    });
  });

  describe("getFavorites", () => {
    it("should call favoritesService.getFavorites with page number", async () => {
      const mockResult = {
        data: {
          favorites: [],
          count: 0,
          totalResults: "0",
          currentPage: 1,
          totalPages: 0,
        },
      };

      jest.spyOn(favoritesService, "getFavorites").mockResolvedValue(mockResult);

      const result = await controller.getFavorites(1);

      expect(favoritesService.getFavorites).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockResult);
    });

    it("should handle default page when not provided", async () => {
      const mockResult = {
        data: {
          favorites: [],
          count: 0,
          totalResults: "0",
          currentPage: 1,
          totalPages: 0,
        },
      };

      jest.spyOn(favoritesService, "getFavorites").mockResolvedValue(mockResult);

      await controller.getFavorites();

      expect(favoritesService.getFavorites).toHaveBeenCalledWith(undefined);
    });

    it("should handle different page numbers", async () => {
      jest.spyOn(favoritesService, "getFavorites").mockResolvedValue({
        data: {
          favorites: [],
          count: 0,
          totalResults: "0",
          currentPage: 2,
          totalPages: 0,
        },
      });

      await controller.getFavorites(2);

      expect(favoritesService.getFavorites).toHaveBeenCalledWith(2);
    });
  });
});
