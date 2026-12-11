import { useState, type FormEvent } from "react";
import { errorMessage } from "../api/client";
import type { GenreDto, TitleRequest, TitleType } from "../api/types";
import { Button, Field, Icon } from "./ui";

interface Props {
  mode: "create" | "edit";
  genres: GenreDto[];
  initial?: TitleRequest;
  submitLabel: string;
  onSubmit: (values: TitleRequest) => Promise<void>;
  onCancel: () => void;
}

export function TitleForm({ mode, genres, initial, submitLabel, onSubmit, onCancel }: Props) {
  const [type, setType] = useState<TitleType>(initial?.type ?? "Movie");
  const [name, setName] = useState(initial?.name ?? "");
  const [year, setYear] = useState(initial ? String(initial.releaseYear) : "");
  const [runtime, setRuntime] = useState(initial?.runtimeMinutes ? String(initial.runtimeMinutes) : "");
  const [genreIds, setGenreIds] = useState<number[]>(initial?.genreIds ?? []);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleGenre(id: number) {
    setGenreIds((current) => (current.includes(id) ? current.filter((g) => g !== id) : [...current, id]));
  }

  function validate(): TitleRequest | string {
    const trimmed = name.trim();
    const y = Number(year);

    if (!trimmed) return "Anna teoksen nimi.";
    if (trimmed.length > 200) return "Teoksen nimi saa olla enintään 200 merkkiä.";
    if (!year || !Number.isInteger(y) || y < 1888 || y > 2100) return "Julkaisuvuoden on oltava välillä 1888-2100.";

    let runtimeMinutes: number | null = null;
    if (type === "Movie") {
      const r = Number(runtime);
      if (!runtime || !Number.isInteger(r) || r < 1 || r > 1000) return "Anna elokuvan kesto minuutteina (1-1000).";
      runtimeMinutes = r;
    }

    return { name: trimmed, type, releaseYear: y, runtimeMinutes, genreIds };
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const result = validate();
    if (typeof result === "string") {
      setError(result);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(result);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form className="add-form" onSubmit={handleSubmit} noValidate>
      <div className="form-section">
        <span className="step">01</span>
        <div>
          <h2>Teoksen tyyppi</h2>
          <p>{mode === "edit" ? "Teoksen tyyppiä ei voi muuttaa." : "Valitse lisäätkö elokuvan vai sarjan."}</p>
        </div>
        <div className="type-toggle">
          <button className={type === "Movie" ? "active" : ""} onClick={() => setType("Movie")} type="button" disabled={mode === "edit"}>
            <Icon name="film" />Elokuva
          </button>
          <button className={type === "Series" ? "active" : ""} onClick={() => setType("Series")} type="button" disabled={mode === "edit"}>
            <Icon name="film" />Sarja
          </button>
        </div>
      </div>

      <div className="form-section">
        <span className="step">02</span>
        <div>
          <h2>Perustiedot</h2>
          <p>Tiedot näkyvät teoksen omalla sivulla.</p>
        </div>
        <div className="fields">
          <Field label="Teoksen nimi" placeholder="Esim. Hiljainen järvi" value={name} onChange={setName} />
          <div className="two-fields">
            <Field label="Julkaisuvuosi" placeholder="2025" type="number" value={year} onChange={setYear} />
            {type === "Movie" && (
              <Field label="Kesto (min)" placeholder="105" type="number" value={runtime} onChange={setRuntime} />
            )}
          </div>
          {type === "Series" && <p>Sarjan kesto lasketaan jaksoista, jotka lisätään teoksen sivulla.</p>}

          <div className="field">
            <span>Lajityypit</span>
            <div className="chip-row" role="group" aria-label="Lajityypit">
              {genres.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`chip ${genreIds.includes(g.id) ? "on" : ""}`}
                  aria-pressed={genreIds.includes(g.id)}
                  onClick={() => toggleGenre(g.id)}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="inline-error" role="alert"><b>{error}</b></div>}
        </div>
      </div>

      <div className="form-actions">
        <Button kind="secondary" onClick={onCancel}>Peruuta</Button>
        <Button type="submit" disabled={submitting}>{submitting ? "Odota…" : submitLabel}</Button>
      </div>
    </form>
  );
}