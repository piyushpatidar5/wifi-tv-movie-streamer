import { useParams } from "react-router-dom";
import { API } from "../constant";

export default function Player() {

  const { name } = useParams();

  return (
    <div className="w-screen h-screen bg-black">

      <video
        controls
        autoPlay
        className="w-full h-full"
        src={`${API}/api/stream/${name}`}
      />

    </div>
  );
}