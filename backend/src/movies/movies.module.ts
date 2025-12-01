import { Module } from "@nestjs/common";
import { MoviesController } from "./movies.controller";
import { MoviesService } from "./movies.service";
import { FavoritesService } from "../favorites.service";

@Module({
  imports: [],
  controllers: [MoviesController],
  providers: [MoviesService, FavoritesService],
})
export class MoviesModule {}
