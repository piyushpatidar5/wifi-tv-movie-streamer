import type { Movie } from "../types/movie";

import MovieCard from "./MovieCard";

type Props = {
  movies: Movie[];
};

export default function MovieGrid({
  movies
}: Props) {

  return (

    <div className="
      grid
      grid-cols-2
      md:grid-cols-4
      lg:grid-cols-6
      gap-6
    ">

      {movies.map(movie => (

        <MovieCard
          key={movie.name}
          movie={movie}
        />

      ))}

    </div>
  );
}