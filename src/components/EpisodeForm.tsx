import { useState, type FormEvent } from "react";
import { errorMessage } from "../api/client";
import type { EpisodeRequest } from "../api/types";
import { Button, Field } from "./ui";

interface Props {
  defaultSeason: number;
  defaultEpisode: number;
  onSubmit: (values: EpisodeRequest) => Promise<void>;
  onCancel: () => void;
}

export function EpisodeForm({ defaultSeason, defaultEpisode, onSubmit, onCancel }: Props) {
  const [season, setSeason] = useState(String(defaultSeason));
  const [episode, setEpisode] = useState(String(defaultEpisode));
  const [name, setName] = useState("");
  const [runtime, setRuntime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): EpisodeRequest | string {
    const s = Number(season);
    const e = Number(episode);
    const r = Number(runtime);

    if (!name.trim()) return "Anna jakson nimi.";
    if (name.trim().length > 200) return "Jakson nimi saa olla enintään 200 merkkiä.";
    if (!Number.isInteger(s) || s < 1 || s > 100) return "Kauden numeron on oltava 1-100.";
    if (!Number.isInteger(e) || e < 1 || e > 1000) return "Jakson numeron on oltava 1-1000.";
    if (!Number.isInteger(r) || r < 1 || r > 600) return "Keston on oltava 1-600 minuuttia.";

    return { seasonNumber: s, episodeNumber: e, name: name.trim(), runtimeMinutes: r };
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault();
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
    <form className="inline-form" onSubmit={handleSubmit} noValidate>
      <div className="two-fields">
        <Field label="Kausi" type="number" value={season} onChange={setSeason} />
        <Field label="Jakso" type="number" value={episode} onChange={setEpisode} />
      </div>
      <Field label="Jakson nimi" placeholder="Esim. Majakan valo" value={name} onChange={setName} />
      <Field label="Kesto (min)" type="number" placeholder="48" value={runtime} onChange={setRuntime} />
      {error && <div className="inline-error" role="alert">{error}</div>}
      <div className="form-actions">
        <Button kind="secondary" onClick={onCancel}>Peruuta</Button>
        <Button type="submit" disabled={submitting}>Lisää jakso</Button>
      </div>
    </form>
  );
}