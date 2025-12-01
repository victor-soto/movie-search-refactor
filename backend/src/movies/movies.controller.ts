import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
} from "@nestjs/common";
import { MoviesService } from "./movies.service";
import * as movieDto from "./dto/movie.dto";
import { ZodValidationPipe } from "nestjs-zod";
import { FavoritesService } from "../favorites.service";

@Controller("movies")
export class MoviesController {
  constructor(
    private readonly moviesService: MoviesService,
    private readonly favoritesService: FavoritesService,
  ) {}

  @Get("search")
  async searchMovies(
    @Query(new ZodValidationPipe(movieDto.MovieQueryParamsSchema))
    query: movieDto.MovieQueryParams,
  ) {
    // BUG: Not validating query parameter
    // BUG: Not handling missing query - will pass undefined to service
    // BUG: If query is empty string, service will make API call with empty search
    // BUG: No validation that pageNumber is valid (NaN, negative, or 0)
    // BUG: If page is "abc", parseInt returns NaN and service receives NaN
    return await this.moviesService.getMovieByTitle(query.q, query.page);
  }

  @Post("favorites")
  async addToFavorites(
    @Body(new ZodValidationPipe(movieDto.FavoriteMovieDtoSchema))
    movieToAdd: movieDto.FavoriteMovieDto,
  ) {
    // BUG: No validation decorators
    // BUG: Not checking if movieToAdd is null/undefined
    // return this.moviesService.addToFavorites(movieToAdd);
    return await this.favoritesService.addFavorites(movieToAdd);
  }

  @Delete("favorites/:imdbID")
  async removeFromFavorites(
    @Param("imdbID", new ZodValidationPipe(movieDto.ImdbIDSchema))
    imdbID: movieDto.ImdbID,
  ) {
    // BUG: No validation
    return await this.favoritesService.removeFavorites(imdbID);
  }

  @Get("favorites/list")
  async getFavorites(
    @Query("page", new ZodValidationPipe(movieDto.PageSchema)) page?: number,
  ) {
    // BUG: No error handling if page is invalid
    // BUG: If page is "0" or negative, service will return wrong results
    // BUG: If page is "abc", parseInt returns NaN, service receives NaN
    // const pageNumber = page ? parseInt(page, 10) : 1;
    // BUG: Not handling case where service throws HttpException for empty favorites
    return await this.favoritesService.getFavorites(page);
  }
}
