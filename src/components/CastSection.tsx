import { useState } from "react";
import { errorMessage } from "../api/client";
import { addCast, createActor, getActors, removeCast } from "../api/actors";
import type { ActorDto, CastDto } from "../api/types";
import { CastForm, type CastFormValues } from "./CastForm";
import { ConfirmDialog } from "./ConfirmDialog";
import { Button, Icon } from "./ui";

interface Props {
  titleId: number;
  cast: CastDto[];
  canManage: boolean;
  onChanged: () => Promise<void>;
}

const initials = (name: string) =>
  name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

const sortByName = (list: ActorDto[]) => [...list].sort((a, b) => a.name.localeCompare(b.name, "fi"));

export function CastSection({ titleId, cast, canManage, onChanged }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [actors, setActors] = useState<ActorDto[] | null>(null);
  const [actorsError, setActorsError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<CastDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadActors() {
    setActorsError(null);
    try {
      setActors(await getActors());
    } catch (err) {
      setActorsError(errorMessage(err));
    }
  }

  function openForm() {
    setError(null);
    setShowForm(true);
    if (!actors) void loadActors();
  }

  async function handleAdd(values: CastFormValues) {
    let actorId = values.actorId;

    if (actorId === null) {
      // Jos nimi on jo listalla, käytetään sitä näyttelijää
      const wanted = values.newName.toLowerCase();
      const existing = (actors ?? []).find((a) => a.name.toLowerCase() === wanted);

      if (existing) {
        actorId = existing.id;
      } else {
        const created = await createActor(values.newName);
        setActors((prev) => sortByName([...(prev ?? []), created]));
        actorId = created.id;
      }
    }

    await addCast(titleId, { actorId, characterName: values.characterName });
    setShowForm(false);
    await onChanged();
  }

  async function handleRemove() {
    if (!removing) return;

    setBusy(true);
    setError(null);
    try {
      await removeCast(titleId, removing.actorId);
      await onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  // Lomakkeessa näkyvät vain näyttelijät, jotka eivät ole vielä tämän teoksen listalla
  const available = (actors ?? []).filter((a) => !cast.some((c) => c.actorId === a.id));

  return (
    <section>
      <div className="section-title">
        <h2>Näyttelijät</h2>
        {canManage && !showForm && (
          <Button kind="secondary" icon="plus" onClick={openForm}>Lisää näyttelijä</Button>
        )}
      </div>

      {error && (
        <div className="banner warning" role="alert">
          <div><b>{error}</b></div>
          <Button kind="ghost" onClick={() => setError(null)}>Sulje</Button>
        </div>
      )}

      {showForm && actorsError && (
        <div className="banner warning" role="alert">
          <div><b>{actorsError}</b></div>
          <Button kind="secondary" onClick={() => void loadActors()}>Yritä uudelleen</Button>
          <Button kind="ghost" onClick={() => setShowForm(false)}>Sulje</Button>
        </div>
      )}

      {showForm && !actorsError && !actors && <p>Ladataan…</p>}

      {showForm && actors && (
        <CastForm actors={available} onSubmit={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      {cast.length === 0 ? (
        <p>Näyttelijöitä ei ole vielä lisätty.</p>
      ) : (
        <div className="cast-list">
          {cast.map((c) => (
            <div className="cast" key={c.actorId}>
              <span>{initials(c.actorName)}</span>
              <div><b>{c.actorName}</b><small>{c.characterName}</small></div>
              {canManage && (
                <button
                  className="cast-remove"
                  aria-label={`Poista ${c.actorName} näyttelijälistalta`}
                  onClick={() => setRemoving(c)}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {removing && (
        <ConfirmDialog
          title="Poistetaanko näyttelijä listalta?"
          text={`${removing.actorName} poistetaan tämän teoksen näyttelijöistä. Näyttelijä säilyy järjestelmässä.`}
          confirmLabel="Poista listalta"
          busy={busy}
          onConfirm={() => void handleRemove()}
          onCancel={() => setRemoving(null)}
        />
      )}
    </section>
  );
}