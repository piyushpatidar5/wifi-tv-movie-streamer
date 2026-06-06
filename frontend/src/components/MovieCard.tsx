import { motion } from "framer-motion";

import { useNavigate } from "react-router-dom";

import type { Movie } from "../types/movie";
import { posters } from "../data/posters";

import { cleanName } from "../utils/cleanName";

type Props = {
  movie: Movie;
};

export default function MovieCard({
  movie
}: Props) {

  const navigate =
    useNavigate();

  return (

    <motion.div

      whileHover={{
        scale: 1.05,
        y: -8
      }}

      transition={{
        type: "spring",
        stiffness: 250
      }}

      onClick={() => {

        navigate(

          `/watch?url=${encodeURIComponent(
            movie.streamUrl
          )}`

        );

      }}

      className="
        cursor-pointer
        bg-zinc-900
        rounded-3xl
        overflow-hidden
        border
        border-zinc-800
        hover:border-red-500
        transition
        shadow-2xl
      "
    >

      <div className="
        relative
        h-[320px]
        overflow-hidden
      ">

        <img

          src={
            posters[movie.name] ||
            "/no-poster.png"
          }

          onError={(e) => {

            (
              e.currentTarget as HTMLImageElement
            ).src = "/no-poster.png";

          }}

          className="
            w-full
            h-full
            object-cover
          "
        />

        <div className="
          absolute
          inset-0
          bg-gradient-to-t
          from-black
          to-transparent
        " />

        <div className="
          absolute
          bottom-3
          left-3
          bg-red-600
          px-3
          py-1
          rounded-full
          text-sm
          font-bold
        ">
          ▶ PLAY
        </div>

      </div>

      <div className="p-4">

        <div className="
          text-sm
          font-semibold
          line-clamp-2
        ">
          {cleanName(movie.name)}
        </div>

      </div>

    </motion.div>
  );
}