import Image from "next/image";
import Link from "next/link";
import type { Movie } from "../../types/movie";
import { BookmarkButton } from "../bookmark-button";

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <article className="flex w-full flex-col gap-1">
      <div className="relative aspect-[241.6/274] w-full overflow-hidden rounded-lg bg-[#F6F7F9]">
        <Link href={`/movies/${movie.id}`} className="block h-full w-full">
          {movie.posterUrl ? (
            <Image
              src={movie.posterUrl}
              alt={`${movie.title} 포스터`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover transition-transform duration-200 ease-in-out hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[#969DA8]">
              이미지 없음
            </div>
          )}
        </Link>

        <div className="absolute right-2 top-2">
          <BookmarkButton movieId={movie.id} />
        </div>
      </div>

      <div className="flex w-full flex-col text-left">
        <Link href={`/movies/${movie.id}`}>
          <h3 className="m-0 truncate pt-[5px] text-sm font-extrabold leading-[1.2] text-[#17191E]">
            {movie.title}
          </h3>
        </Link>
        <p className="m-0 text-xs font-normal leading-[14px] text-[#969DA8]">
          {movie.releaseDate}
        </p>
      </div>
    </article>
  );
}
