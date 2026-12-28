"use client";

import type { Movie } from "../../types/movie";
import { useUIStore, type CardSize } from "../../stores/ui-store";
import { cn } from "../../utils/cn";
import { MovieCard } from "./movie-card";

const GRID_COLUMNS: Record<CardSize, string> = {
  sm: "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6",
  md: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  lg: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

interface MovieGridProps {
  title: string;
  movies: Movie[];
}

export function MovieGrid({ title, movies }: MovieGridProps) {
  const cardSize = useUIStore((state) => state.cardSize);

  return (
    <>
      <h2 className="mb-5 text-left text-[1.4rem] font-bold text-[#0f172a]">
        {title}
      </h2>

      <section className={cn("grid w-full gap-5", GRID_COLUMNS[cardSize])}>
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </section>
    </>
  );
}
