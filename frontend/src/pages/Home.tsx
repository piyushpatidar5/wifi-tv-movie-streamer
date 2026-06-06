import axios from "axios";

import {
  useEffect,
  useMemo,
  useState
} from "react";

import Header from "../components/Header";

import MovieGrid from "../components/MovieGrid";

import type { Movie } from "../types/movie";
import { API } from "../constant"

export default function Home() {

  const [movies, setMovies] =
    useState<Movie[]>([]);

  const [search, setSearch] =
    useState("");

  useEffect(() => {

    axios
      .get(`${API}/api/videos_old`)
      .then(res => {

        setMovies(res.data);

      })
      .catch(err => {

        console.error(
          "Failed to load movies",
          err
        );

      });

  }, []);

  const filteredMovies = useMemo(() => {

    return movies.filter(movie =>

      movie.name
        .toLowerCase()
        .includes(search.toLowerCase())

    );

  }, [movies, search]);

  return (

    <div className="
      min-h-screen
      bg-black
      text-white
    ">

      <Header
        search={search}
        setSearch={setSearch}
      />

      <div className="p-6">

        <div className="
          mb-6
          text-zinc-400
          text-sm
        ">
          {filteredMovies.length} Movies Available
        </div>

        <MovieGrid
          movies={filteredMovies}
        />

      </div>

    </div>
  );
}