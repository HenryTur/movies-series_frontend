import type { ReviewDto } from "../api/types";
import { Stars } from "./ui";

interface Props {
  review: ReviewDto;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function ReviewItem({ review, canEdit, canDelete, onEdit, onDelete }: Props) {
  return (
    <article className="review">
      <span className="avatar">{review.username.slice(0, 2).toUpperCase()}</span>
      <div>
        <div className="review-head">
          <div><b>{review.username}</b><Stars small value={review.rating} /></div>
          <span>{new Date(review.createdAt).toLocaleDateString("fi-FI")}</span>
        </div>
        {review.comment && <p>{review.comment}</p>}
        <div className="review-actions">
          {canEdit && <button onClick={onEdit}>Muokkaa</button>}
          {canDelete && <button className="danger-text" onClick={onDelete}>Poista</button>}
        </div>
      </div>
    </article>
  );
}