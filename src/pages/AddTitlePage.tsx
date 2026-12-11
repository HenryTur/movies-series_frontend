import { useNavigate } from "react-router-dom";
import type { TitleRequest } from "../api/types";
import { createTitle } from "../api/titles";
import { TitleForm } from "../components/TitleForm";
import { Button } from "../components/ui";
import { useGenres } from "../hooks/useGenres";

export function AddTitlePage() {
  const navigate = useNavigate();
  const { genres, error, retry } = useGenres();

  async function handleSubmit(values: TitleRequest) {
    const created = await createTitle(values);
    navigate(`/titles/${created.id}`);
  }

  return (
    <main className="page narrow-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Katalogin hallinta</span>
          <h1>Lisää uusi teos</h1>
          <p>Täydennä teoksen perustiedot. Jaksot lisätään teoksen sivulla.</p>
        </div>
      </div>

      {error && (
        <div className="banner warning" role="alert">
          <div><b>{error}</b></div>
          <Button kind="secondary" onClick={retry}>Yritä uudelleen</Button>
        </div>
      )}

      {!genres && !error && <p>Ladataan…</p>}

      {genres && (
        <TitleForm
          mode="create"
          genres={genres}
          submitLabel="Lisää katalogiin"
          onSubmit={handleSubmit}
          onCancel={() => navigate("/")}
        />
      )}
    </main>
  );
}