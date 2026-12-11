import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiError, errorMessage } from "../api/client";
import { getTitle, updateTitle } from "../api/titles";
import type { TitleDetail, TitleRequest } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { TitleForm } from "../components/TitleForm";
import { Button, EmptyState } from "../components/ui";
import { useGenres } from "../hooks/useGenres";

type LoadState =
  | { status: "loading" }
  | { status: "error"; code: number; message: string }
  | { status: "ok"; title: TitleDetail };

export function EditTitlePage() {
  const { id } = useParams();
  const titleId = Number(id);
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { genres, error: genresError, retry } = useGenres();
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    if (!Number.isInteger(titleId) || titleId <= 0) {
      setState({ status: "error", code: 404, message: "Teosta ei löytynyt." });
      return;
    }

    setState({ status: "loading" });
    getTitle(titleId)
      .then((title) => { if (!cancelled) setState({ status: "ok", title }); })
      .catch((err) => {
        if (!cancelled) {
          setState({ status: "error", code: err instanceof ApiError ? err.status : 0, message: errorMessage(err) });
        }
      });

    return () => { cancelled = true; };
  }, [titleId]);

  const backToTitle = () => navigate(`/titles/${titleId}`);

  if (state.status === "error") {
    return (
      <main className="page">
        <EmptyState
          kind="search"
          title={state.code === 404 ? "Teosta ei löytynyt" : "Teoksen lataus epäonnistui"}
          text={state.message}
          action={<Button kind="secondary" onClick={() => navigate("/")}>Palaa katalogiin</Button>}
        />
      </main>
    );
  }

  if (state.status === "loading" || (!genres && !genresError)) {
    return <main className="page narrow-page"><p>Ladataan…</p></main>;
  }

  if (genresError || !genres) {
    return (
      <main className="page narrow-page">
        <div className="banner warning" role="alert">
          <div><b>{genresError}</b></div>
          <Button kind="secondary" onClick={retry}>Yritä uudelleen</Button>
        </div>
      </main>
    );
  }

  const { title } = state;
  const canManage = !!user && (isAdmin || user.userId === title.createdByUserId);

  if (!canManage) {
    return (
      <main className="page">
        <EmptyState
          kind="user"
          title="Ei oikeutta muokata"
          text="Vain teoksen lisääjä tai ylläpitäjä voi muokata teosta."
          action={<Button kind="secondary" onClick={backToTitle}>Takaisin teokseen</Button>}
        />
      </main>
    );
  }

  const initial: TitleRequest = {
    name: title.name,
    type: title.type,
    releaseYear: title.releaseYear,
    runtimeMinutes: title.runtimeMinutes,
    genreIds: genres.filter((g) => title.genres.includes(g.name)).map((g) => g.id),
  };

  async function handleSubmit(values: TitleRequest) {
    await updateTitle(titleId, values);
    backToTitle();
  }

  return (
    <main className="page narrow-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Katalogin hallinta</span>
          <h1>Muokkaa teosta</h1>
          <p>{title.name}</p>
        </div>
      </div>

      <TitleForm
        mode="edit"
        genres={genres}
        initial={initial}
        submitLabel="Tallenna muutokset"
        onSubmit={handleSubmit}
        onCancel={backToTitle}
      />
    </main>
  );
}