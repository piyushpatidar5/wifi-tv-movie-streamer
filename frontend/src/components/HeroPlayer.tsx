import type { Movie } from "../types/movie";

import { cleanName } from "../utils/cleanName";

type Props = {
  movie: Movie;
};

export default function HeroPlayer({
  movie
}: Props) {

  return (

    <div className="
      relative
      w-full
      h-[70vh]
      bg-black
    ">

      <video

        key={movie.streamUrl}

        controls

        autoPlay

        className="
          w-full
          h-full
          object-cover
          bg-black
        "

        src={movie.streamUrl}

      />

      <div className="
        absolute
        bottom-0
        left-0
        right-0
        p-10
        bg-gradient-to-t
        from-black
        via-black/70
        to-transparent
      ">

        <h1 className="
          text-4xl
          md:text-6xl
          font-bold
          mb-4
          drop-shadow-2xl
        ">
          {cleanName(movie.name)}
        </h1>

        <div className="
          text-zinc-300
          text-lg
          max-w-3xl
        ">
          Stream directly from your local server.
        </div>

      </div>

    </div>
  );
}