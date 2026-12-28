import type { TmdbMovie } from "../../api/movies/models";
import type { Movie } from "../../types/movie";
import { getTmdbPosterUrl } from "./tmdb-image";

export function toMovie(item: TmdbMovie): Movie {
  return {
    id: item.id,
    title: item.title,
    releaseDate: item.release_date,
    posterUrl: getTmdbPosterUrl(item.poster_path),
  };
}
