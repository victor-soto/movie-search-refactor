import { Test, TestingModule } from "@nestjs/testing";
import { FavoritesService } from "./favorites.service";
import { FavoriteMovieDto } from "./movies/dto/movie.dto";
import * as fs from "fs";
import * as chokidar from "chokidar";

jest.mock("fs/promises");
jest.mock("fs", () => {
  const mockMkdir = jest.fn().mockResolvedValue(undefined);
  return {
    constants: { F_OK: 0 },
    promises: {
      mkdir: mockMkdir,
    },
  };
});
jest.mock("chokidar");

import * as fsPromises from "fs/promises";

const mockAccess = fsPromises.access as jest.MockedFunction<typeof fsPromises.access>;
const mockReadFile = fsPromises.readFile as jest.MockedFunction<typeof fsPromises.readFile>;
const mockWriteFile = fsPromises.writeFile as jest.MockedFunction<typeof fsPromises.writeFile>;
const mockMkdir = fsPromises.mkdir as jest.MockedFunction<typeof fsPromises.mkdir>;

const mockedFs = fs as jest.Mocked<typeof fs>;
const mockedFsMkdir = mockedFs.promises.mkdir as jest.MockedFunction<any>;
const mockedChokidar = chokidar as jest.Mocked<typeof chokidar>;

describe("FavoritesService", () => {
  let service: FavoritesService;
  let mockWatcher: any;

  beforeEach(async () => {
    mockWatcher = {
      on: jest.fn().mockReturnThis(),
      close: jest.fn().mockResolvedValue(undefined),
    };

    mockedChokidar.watch.mockReturnValue(mockWatcher);
    mockAccess.mockResolvedValue(undefined);
    mockReadFile.mockResolvedValue(JSON.stringify([]));
    mockWriteFile.mockResolvedValue(undefined);
    mockMkdir.mockResolvedValue(undefined);
    mockedFsMkdir.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [FavoritesService],
    }).compile();

    service = module.get<FavoritesService>(FavoritesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("initialization", () => {
    it("should load favorites on module init", async () => {
      const mockFavorites = [
        {
          title: "Test Movie",
          imdbID: "tt1234567",
          year: "2020",
          poster: "http://test.com/poster.jpg",
        },
      ];

      mockReadFile.mockResolvedValue(JSON.stringify(mockFavorites));

      await service.onModuleInit();

      expect(mockReadFile).toHaveBeenCalled();
      expect(mockedChokidar.watch).toHaveBeenCalled();
    });

    it("should create empty file if favorites.json does not exist", async () => {
      const error: any = new Error("ENOENT");
      error.code = "ENOENT";
      mockAccess.mockRejectedValue(error);

      // Create a new service instance for this test
      const module: TestingModule = await Test.createTestingModule({
        providers: [FavoritesService],
      }).compile();

      const newService = module.get<FavoritesService>(FavoritesService);
      await newService.onModuleInit();

      expect(mockedFsMkdir).toHaveBeenCalled();
      expect(mockWriteFile).toHaveBeenCalled();
    });

    it("should setup file watcher", async () => {
      await service.onModuleInit();

      expect(mockedChokidar.watch).toHaveBeenCalled();
      expect(mockWatcher.on).toHaveBeenCalledWith("change", expect.any(Function));
      expect(mockWatcher.on).toHaveBeenCalledWith("error", expect.any(Function));
    });
  });

  describe("addFavorites", () => {
    beforeEach(async () => {
      await service.onModuleInit();
    });

    it("should add a new favorite", async () => {
      const newFavorite: FavoriteMovieDto = {
        title: "New Movie",
        imdbID: "tt9999999",
        year: "2023",
        poster: "http://test.com/new.jpg",
      };

      const result = await service.addFavorites(newFavorite);

      expect(result.data.message).toBe("Movie added to favorites");
      expect(mockWriteFile).toHaveBeenCalled();
    });

    it("should throw error if movie already exists (case-insensitive)", async () => {
      const favorite: FavoriteMovieDto = {
        title: "Test Movie",
        imdbID: "tt1234567",
        year: "2020",
        poster: "http://test.com/poster.jpg",
      };

      await service.addFavorites(favorite);

      const duplicateFavorite: FavoriteMovieDto = {
        ...favorite,
        imdbID: "TT1234567", // Different case
      };

      await expect(service.addFavorites(duplicateFavorite)).rejects.toThrow(
        "Movie already in favorites",
      );
    });
  });

  describe("removeFavorites", () => {
    beforeEach(async () => {
      const mockFavorites = [
        {
          title: "Test Movie",
          imdbID: "tt1234567",
          year: "2020",
          poster: "http://test.com/poster.jpg",
        },
      ];
      mockReadFile.mockResolvedValue(JSON.stringify(mockFavorites));
      await service.onModuleInit();
    });

    it("should remove a favorite by imdbID", async () => {
      const result = await service.removeFavorites("tt1234567");

      expect(result.data.message).toBe("Movie removed from favorites");
      expect(mockWriteFile).toHaveBeenCalled();
    });

    it("should remove favorite with case-insensitive imdbID", async () => {
      const result = await service.removeFavorites("TT1234567");

      expect(result.data.message).toBe("Movie removed from favorites");
    });

    it("should throw error if movie not found", async () => {
      await expect(service.removeFavorites("tt9999999")).rejects.toThrow(
        "Movie not found in favorites",
      );
    });
  });

  describe("getFavorites", () => {
    beforeEach(async () => {
      const mockFavorites = Array.from({ length: 25 }, (_, i) => ({
        title: `Movie ${i + 1}`,
        imdbID: `tt${String(i + 1).padStart(7, "0")}`,
        year: "2020",
        poster: `http://test.com/poster${i + 1}.jpg`,
      }));
      mockReadFile.mockResolvedValue(JSON.stringify(mockFavorites));
      await service.onModuleInit();
    });

    it("should return paginated favorites", async () => {
      const result = await service.getFavorites(1, 10);

      expect(result.data.favorites).toHaveLength(10);
      expect(result.data.count).toBe(10);
      expect(result.data.totalResults).toBe("25");
      expect(result.data.currentPage).toBe(1);
      expect(result.data.totalPages).toBe(3);
    });

    it("should return correct page of favorites", async () => {
      const result = await service.getFavorites(2, 10);

      expect(result.data.favorites).toHaveLength(10);
      expect(result.data.currentPage).toBe(2);
      expect(result.data.favorites[0].title).toBe("Movie 11");
    });

    it("should return remaining favorites on last page", async () => {
      const result = await service.getFavorites(3, 10);

      expect(result.data.favorites).toHaveLength(5);
      expect(result.data.count).toBe(5);
      expect(result.data.currentPage).toBe(3);
    });

    it("should return empty result when no favorites exist", async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([]));
      await service.onModuleInit();

      const result = await service.getFavorites(1, 10);

      expect(result.data.favorites).toHaveLength(0);
      expect(result.data.totalResults).toBe("0");
      expect(result.data.totalPages).toBe(0);
    });

    it("should handle invalid page numbers", async () => {
      const result = await service.getFavorites(-1, 10);

      expect(result.data.currentPage).toBe(1); // Should default to page 1
    });
  });

  describe("findFavoriteByImdbID", () => {
    beforeEach(async () => {
      const mockFavorites = [
        {
          title: "Test Movie",
          imdbID: "tt1234567",
          year: "2020",
          poster: "http://test.com/poster.jpg",
        },
      ];
      mockReadFile.mockResolvedValue(JSON.stringify(mockFavorites));
      await service.onModuleInit();
    });

    it("should return true if favorite exists", () => {
      const result = service.findFavoriteByImdbID("tt1234567");

      expect(result).toBe(true);
    });

    it("should return false if favorite does not exist", () => {
      const result = service.findFavoriteByImdbID("tt9999999");

      expect(result).toBe(false);
    });

    it("should be case-insensitive", () => {
      const result = service.findFavoriteByImdbID("TT1234567");

      expect(result).toBe(true);
    });
  });

  describe("cleanup", () => {
    it("should close file watcher on module destroy", async () => {
      await service.onModuleInit();
      await service.onModuleDestroy();

      expect(mockWatcher.close).toHaveBeenCalled();
    });
  });
});
