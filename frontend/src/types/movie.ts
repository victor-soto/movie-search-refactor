import { z } from "zod";

// BUG: Inconsistent type definitions, missing some fields
export const MovieSchema = z
  .object({
    title: z.string().nonempty(),
    imdbID: z.string().nonempty(),
    year: z.string().nonempty(),
    poster: z.string().optional(),
  })
  .strict();

export const FavoriteMovieSchema = MovieSchema.extend({
  isFavorite: z.boolean(),
}).strict();

export const SearchMoviesResponseSchema = z.object({
  data: z.object({
    movies: z.array(FavoriteMovieSchema),
    count: z.number(),
    totalResults: z.string(),
    totalPages: z.number(),
  })
})

export const FavoritesResponseSchema = z.object({
  data: z.object({
    favorites: z.array(MovieSchema),
    count: z.number(),
    totalResults: z.string(),
    currentPage: z.number(),
    totalPages: z.number(),
  })
})

export const ImdbIDSchema = z.string().nonempty();
export type Movie = z.infer<typeof MovieSchema>;
export type FavoriteMovie = z.infer<typeof FavoriteMovieSchema>;
export type FavoritesResponse = z.infer<typeof FavoritesResponseSchema>;
export type SearchMoviesResponse = z.infer<typeof SearchMoviesResponseSchema>;
export type ImdbID = z.infer<typeof ImdbIDSchema>;
