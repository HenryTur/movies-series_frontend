import { useState, type FormEvent } from "react";
import { errorMessage } from "../api/client";
import { Button } from "./ui";

interface Props {
  initialRating?: number;
  initialComment?: string;
  submitLabel: string;
  onSubmit: (rating: number, comment: string | null) => Promise<void>;
  onCancel?: () => void;
}

export function ReviewForm({ initialRating = 0, initialComment = "", submitLabel, onSubmit, onCancel }: Props) {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Valitse arvosana 1-5 tähteä.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(rating, comment.trim() || null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="star-picker" role="radiogroup" aria-label="Arvosana">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === rating}
            aria-label={`${n} tähteä`}
            className={n <= rating ? "on" : ""}
            onClick={() => setRating(n)}
          >★</button>
        ))}
      </div>
      <label className="field">
        <span>Kommentti</span>
        <textarea placeholder="Kirjoita arviosi..." value={comment} maxLength={2000} onChange={(e) => setComment(e.target.value)} />
      </label>
      {error && <div className="inline-error" role="alert">{error}</div>}
      <Button type="submit" disabled={submitting}>{submitLabel}</Button>
      {onCancel && <Button kind="secondary" onClick={onCancel}>Peruuta</Button>}
    </form>
  );
}