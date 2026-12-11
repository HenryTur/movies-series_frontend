import { useState, type FormEvent } from "react";
import { errorMessage } from "../api/client";
import type { ActorDto } from "../api/types";
import { Button, Field, Select } from "./ui";

export interface CastFormValues {
  actorId: number | null;
  newName: string;
  characterName: string;
}

interface Props {
  actors: ActorDto[];
  onSubmit: (values: CastFormValues) => Promise<void>;
  onCancel: () => void;
}

export function CastForm({ actors, onSubmit, onCancel }: Props) {
  const [mode, setMode] = useState<"existing" | "new">(actors.length > 0 ? "existing" : "new");
  const [actorId, setActorId] = useState("");
  const [newName, setNewName] = useState("");
  const [character, setCharacter] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): string | null {
    if (mode === "existing" && !actorId) return "Valitse näyttelijä.";

    if (mode === "new") {
      const name = newName.trim();
      if (!name) return "Anna näyttelijän nimi.";
      if (name.length > 200) return "Näyttelijän nimi saa olla enintään 200 merkkiä.";
    }

    const role = character.trim();
    if (!role) return "Anna hahmon nimi.";
    if (role.length > 200) return "Hahmon nimi saa olla enintään 200 merkkiä.";

    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        actorId: mode === "existing" ? Number(actorId) : null,
        newName: newName.trim(),
        characterName: character.trim(),
      });
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  function switchMode() {
    setMode(mode === "existing" ? "new" : "existing");
    setError(null);
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit} noValidate>
      {mode === "existing" ? (
        <Select label="Näyttelijä" value={actorId} onChange={setActorId}>
          <option value="">Valitse näyttelijä</option>
          {actors.map((a) => <option key={a.id} value={String(a.id)}>{a.name}</option>)}
        </Select>
      ) : (
        <Field label="Uuden näyttelijän nimi" placeholder="Esim. Elina Kallio" value={newName} onChange={setNewName} />
      )}

      {actors.length > 0 && (
        <Button kind="ghost" onClick={switchMode}>
          {mode === "existing" ? "Lisää uusi näyttelijä" : "Valitse olemassa oleva näyttelijä"}
        </Button>
      )}

      <Field label="Hahmon nimi" placeholder="Esim. Saara" value={character} onChange={setCharacter} />

      {error && <div className="inline-error" role="alert">{error}</div>}

      <div className="form-actions">
        <Button kind="secondary" onClick={onCancel}>Peruuta</Button>
        <Button type="submit" disabled={submitting}>{submitting ? "Odota…" : "Lisää näyttelijä"}</Button>
      </div>
    </form>
  );
}