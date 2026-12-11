import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { getGenres } from "../api/titles";
import type { GenreDto } from "../api/types";

export function useGenres() {
  const [genres, setGenres] = useState<GenreDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);

    getGenres()
      .then((data) => { if (!cancelled) setGenres(data); })
      .catch((err) => { if (!cancelled) setError(errorMessage(err)); });

    return () => { cancelled = true; };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { genres, error, retry };
}