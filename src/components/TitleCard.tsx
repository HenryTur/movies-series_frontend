import { useNavigate } from "react-router-dom";
import { posterPosition, typeLabels } from "../api/mappings";
import type { TitleListItem } from "../api/types";
import { Badge, Poster, Stars } from "./ui";

export function TitleCard({ item }: { item: TitleListItem }) {
  const navigate = useNavigate();
  const open = () => navigate(`/titles/${item.id}`);

  return (
    <article
      className="title-card"
      onClick={open}
      onKeyDown={(e) => { if (e.key === "Enter") open(); }}
      tabIndex={0}
    >
      <div className="poster-wrap">
        <Poster pos={posterPosition(item.id)} />
        <Badge tone={item.type === "Series" ? "teal" : "default"}>{typeLabels[item.type]}</Badge>
      </div>
      <div className="card-copy">
        <p>{item.releaseYear}</p>
        <h3>{item.name}</h3>
        <div className="rating-row">
          <Stars small value={item.average} />
          <span>{item.reviewCount === 1 ? "1 arvio" : `${item.reviewCount} arviota`}</span>
        </div>
      </div>
    </article>
  );
}