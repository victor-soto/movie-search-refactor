import { Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import * as path from "path";
import { access, readFile, writeFile } from "fs/promises";
import * as fs from "fs";
import * as chokidar from "chokidar";
import { FavoriteMovieDto } from "./movies/dto/movie.dto";
import { ITEMS_PER_PAGE } from "./constants/pagination";

export class FavoritesService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(FavoritesService.name);
  private favorites: FavoriteMovieDto[] = [];
  private watcher: chokidar.FSWatcher | null = null;
  private isReloading = false;

  private readonly favoritesFilePath = path.join(
    process.cwd(),
    "data",
    "favorites.json",
  );

  async onModuleInit() {
    this.logger.log("FavoritesService initialized");
    await this.loadFavorites();
    this.setupFileWatcher();
  }

  async onModuleDestroy() {
    if (this.watcher) {
      await this.watcher.close();
      this.logger.log("File watcher closed");
    }
  }

  private setupFileWatcher() {
    try {
      // Watch favorites.json for external changes
      this.watcher = chokidar.watch(this.favoritesFilePath, {
        persistent: true,
        ignoreInitial: true,
        awaitWriteFinish: {
          stabilityThreshold: 100,
          pollInterval: 100,
        },
      });

      this.watcher.on("change", () => {
        this.handleFileChange();
      });

      this.watcher.on("error", (error) => {
        this.logger.error("File watcher error:", error);
      });

      this.logger.debug("File watcher initialized");
    } catch (error) {
      this.logger.error("Failed to setup file watcher:", error);
    }
  }

  private handleFileChange() {
    this.logger.log("Favorites file changed externally, reloading...");
    this.loadFavorites().catch((error) => {
      this.logger.error("Failed to reload favorites after file change:", error);
    });
  }

  private async loadFavorites() {
    // Prevent concurrent reloads
    if (this.isReloading) {
      this.logger.debug("Reload already in progress, skipping");
      return;
    }

    this.isReloading = true;
    try {
      await access(this.favoritesFilePath, fs.constants.F_OK);
      const fileContent = await readFile(this.favoritesFilePath, "utf-8");
      this.favorites = JSON.parse(fileContent) as FavoriteMovieDto[];
      this.logger.debug(`Loaded ${this.favorites.length} favorites`);
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (err.code === "ENOENT") {
        // File doesn't exist - initialize empty
        this.logger.log(
          "Favorites file not found. Initializing with empty array and creating file.",
        );
        this.favorites = [];
        await this.saveFavorites();
      } else {
        // Actual error - log but don't crash
        this.logger.error(
          "Error loading favorites",
          (err as Error).stack ?? err,
        );
        // Keep existing favorites in memory rather than crashing
      }
    } finally {
      this.isReloading = false;
    }
  }

  public async saveFavorites() {
    try {
      // Ensure data directory exists
      const dataDir = path.dirname(this.favoritesFilePath);
      await fs.promises.mkdir(dataDir, { recursive: true });

      const jsonContent = JSON.stringify(this.favorites, null, 2);
      await writeFile(this.favoritesFilePath, jsonContent, "utf-8");
      this.logger.debug("Favorites saved successfully");
    } catch (err) {
      this.logger.error("Error saving favorites", (err as Error).stack ?? err);
      throw new Error("Failed to save favorites");
    }
  }

  public async addFavorites(
    item: FavoriteMovieDto,
  ): Promise<{ data: { message: string } }> {
    if (
      this.favorites.some(
        (favorite) =>
          favorite.imdbID.toLowerCase() === item.imdbID.toLowerCase(),
      )
    ) {
      throw new Error("Movie already in favorites");
    }
    this.favorites.push(item);
    await this.saveFavorites();
    return {
      data: {
        message: "Movie added to favorites",
      },
    };
  }

  public async removeFavorites(
    imdbID: string,
  ): Promise<{ data: { message: string } }> {
    const idx = this.favorites.findIndex(
      (favorite) => favorite.imdbID.toLowerCase() === imdbID.toLowerCase(),
    );
    if (idx === -1) {
      throw new Error("Movie not found in favorites");
    }
    this.favorites.splice(idx, 1);
    await this.saveFavorites();
    return {
      data: {
        message: "Movie removed from favorites",
      },
    };
  }

  public async getFavorites(
    page: number = 1,
    pageSize: number = ITEMS_PER_PAGE,
  ): Promise<{
    data: {
      favorites: FavoriteMovieDto[];
      count: number;
      totalResults: string;
      currentPage: number;
      totalPages: number;
    };
  }> {
    // Reload from disk before reading to ensure freshness
    await this.loadFavorites();

    // Validate inputs
    if (page < 1) page = 1;
    if (pageSize < 1) pageSize = 10;

    // Return empty result if no favorites (don't throw)
    if (this.favorites.length === 0) {
      return {
        data: {
          favorites: [],
          count: 0,
          totalResults: "0",
          currentPage: page,
          totalPages: 0,
        },
      };
    }

    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedFavorites = this.favorites.slice(startIndex, endIndex);

    return {
      data: {
        favorites: paginatedFavorites,
        count: paginatedFavorites.length,
        totalResults: this.favorites.length.toString(),
        currentPage: page,
        totalPages: Math.ceil(this.favorites.length / pageSize),
      },
    };
  }

  public findFavoriteByImdbID(imdbID: string): boolean {
    return this.favorites.some(
      (favorite) => favorite.imdbID.toLowerCase() === imdbID.toLowerCase(),
    );
  }
}
