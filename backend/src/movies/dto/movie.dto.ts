import z from "zod";

// TODO: Add validation decorators
export const MovieDtoSchema = z
  .object({
    title: z.string().nonempty(),
    imdbID: z.string().nonempty(),
    year: z.string().nonempty(),
    poster: z.string().optional(),
  })
  .strict();

export const FavoriteMovieDtoSchema = MovieDtoSchema.extend({
  isFavorite: z.boolean(),
}).strict();

export const MovieQueryParamsSchema = z
  .object({
    q: z.string().nonempty(),
    page: z.coerce.number().min(1).optional().default(1),
  })
  .strict();

export const MovieApiDto = z
  .object({
    Title: z.string().nonempty(),
    Year: z.string().nonempty(),
    imdbID: z.string().nonempty(),
    Type: z.string().nonempty(),
    Poster: z.string().nonempty(),
  })
  .strict();

export const ImdbIDSchema = z.string().nonempty();
export const PageSchema = z.coerce.number().min(1).optional().default(1);

export type MovieQueryParams = z.infer<typeof MovieQueryParamsSchema>;
export type MovieDto = z.infer<typeof MovieDtoSchema>;
export type ImdbID = z.infer<typeof ImdbIDSchema>;
export type Page = z.infer<typeof PageSchema>;
export type FavoriteMovieDto = z.infer<typeof FavoriteMovieDtoSchema>;
export type MovieApiDto = z.infer<typeof MovieApiDto>;
