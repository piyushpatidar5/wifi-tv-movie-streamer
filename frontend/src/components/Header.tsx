type Props = {
  search: string;
  setSearch: (value: string) => void;
};

export default function Header({
  search,
  setSearch
}: Props) {

  return (

    <div className="
      sticky
      top-0
      z-50
      backdrop-blur-xl
      bg-black/70
      border-b
      border-zinc-800
    ">

      <div className="
        flex
        flex-col
        md:flex-row
        items-center
        justify-between
        gap-4
        p-5
      ">

        <h1 className="
          text-3xl
          md:text-4xl
          font-bold
        ">
          🎬 My Movies
        </h1>

        <input
          value={search}
          onChange={e =>
            setSearch(e.target.value)
          }
          placeholder="Search movies..."
          className="
            w-full
            md:w-[350px]
            p-4
            rounded-2xl
            bg-zinc-900
            border
            border-zinc-700
            outline-none
          "
        />

      </div>

    </div>
  );
}