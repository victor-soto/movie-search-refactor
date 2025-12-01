import { Injectable } from "@nestjs/common";
import { MovieApiDto } from "./dto/movie.dto";
import axios from "axios";
import { ConfigService } from "@nestjs/config";
import { FavoritesService } from "../favorites.service";
import { ITEMS_PER_PAGE } from "../constants/pagination";

@Injectable()
export class MoviesService {
  private readonly baseUrl: string;

  // BUG: Hardcoded API key fallback - security issue
  constructor(
    private readonly configService: ConfigService,
    private readonly favoriteService: FavoritesService,
  ) {
    this.baseUrl = `${this.configService.get("OMDB_API_URL")}/?apikey=${this.configService.get("OMDB_API_KEY")}`;
  }

  async searchMovies(
    title: string,
    page: number = 1,
  ): Promise<{
    movies: MovieApiDto[];
    totalResults: string;
  }> {
    // BUG: No input validation, no error handling
    const response = await axios.get<{
      Response: string;
      Error: string;
      Search: [];
      totalResults: string;
    }>(
      `${this.baseUrl}&s=${encodeURIComponent(title)}&plot=full&page=${page}`, // BUG: Missing encodeURIComponent
    );

    // BUG: OMDb API returns Response: "False" (string) when no results, not a boolean
    // This check will fail silently - Response field is always a string
    if (response.data.Response === "False" || response.data.Error) {
      return { movies: [], totalResults: "0" };
    }

    return {
      movies: response.data.Search || [],
      totalResults: response.data.totalResults || "0",
    };
  }

  async getMovieByTitle(title: string, page: number = 1) {
    // BUG: No try-catch, will crash on API errors
    const response = await this.searchMovies(title, page);
    // BUG: Inefficient - checking favorites on every search
    // BUG: favorites array might be stale if file was modified externally
    const formattedResponse = response.movies.map((movie: MovieApiDto) => {
      // BUG: Case-sensitive comparison - some IDs might have different casing
      const isFavorite = this.favoriteService.findFavoriteByImdbID(
        movie.imdbID,
      );
      return {
        title: movie.Title,
        imdbID: movie.imdbID,
        year: movie.Year, // BUG: Should parse to number, also handles "1999-2000" format incorrectly
        poster: movie.Poster,
        isFavorite,
      };
    });

    const totalPages = Math.ceil(
      parseInt(response.totalResults) / ITEMS_PER_PAGE,
    );

    return {
      data: {
        movies: formattedResponse,
        count: formattedResponse.length,
        totalResults: response.totalResults,
        totalPages,
      },
    };
  }
}
