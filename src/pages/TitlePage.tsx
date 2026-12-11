import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ApiError, errorMessage } from "../api/client";
import { posterPosition, statusLabels, statusOrder, typeLabels } from "../api/mappings";
import { createReview, deleteReview, getReviews, updateReview } from "../api/reviews";
import { addEpisode, deleteTitle, getTitle } from "../api/titles";
import type { EpisodeRequest, ReviewDto, TitleDetail, WatchlistItemDto, WatchStatus } from "../api/types";
import { addToWatchlist, getWatchlist, removeFromWatchlist, updateWatchStatus } from "../api/watchlist";
import { useAuth } from "../auth/AuthContext";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EpisodeForm } from "../components/EpisodeForm";
import { ReviewForm } from "../components/ReviewForm";
import { ReviewItem } from "../components/ReviewItem";
import { Badge, Button, EmptyState, Icon, Poster, Select, Stars } from "../components/ui";

type LoadState =
  | { status: "loading" }
  | { status: "error"; code: number; message: string }
  | { status: "ok"; title: TitleDetail; reviews: ReviewDto[] };

type Confirm = { kind: "title" } | { kind: "review"; id: number };

const initials = (name: string) =>
  name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

export function TitlePage() {
  const { id } = useParams();
  const titleId = Number(id);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin } = useAuth();

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [watchItem, setWatchItem] = useState<WatchlistItemDto | null>(null);
  const [watchLoaded, setWatchLoaded] = useState(false);
  const [season, setSeason] = useState<number | null>(null);
  const [showEpisodeForm, setShowEpisodeForm] = useState(false);
  const [editingReview, setEditingReview] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const loadId = useRef(0);

  const load = useCallback(async (showLoading: boolean) => {
    const mine = ++loadId.current;
    if (showLoading) setState({ status: "loading" });

    try {
      const [title, reviews] = await Promise.all([getTitle(titleId), getReviews(titleId)]);
      if (mine === loadId.current) setState({ status: "ok", title, reviews });
    } catch (err) {
      if (mine !== loadId.current) return;
      if (showLoading) {
        setState({ status: "error", code: err instanceof ApiError ? err.status : 0, message: errorMessage(err) });
      } else {
        setActionError(errorMessage(err));
      }
    }
  }, [titleId]);

  useEffect(() => {
    setSeason(null);
    setShowEpisodeForm(false);
    setEditingReview(false);
    setActionError(null);

    if (!Number.isInteger(titleId) || titleId <= 0) {
      setState({ status: "error", code: 404, message: "Teosta ei löytynyt." });
      return;
    }
    void load(true);
  }, [titleId, load]);

  // Käyttäjän katselutila tälle teokselle
  useEffect(() => {
    let cancelled = false;
    setWatchItem(null);

    if (!user) {
      setWatchLoaded(true);
      return;
    }

    setWatchLoaded(false);
    getWatchlist()
      .then((items) => { if (!cancelled) setWatchItem(items.find((i) => i.titleId === titleId) ?? null); })
      .catch(() => { /* paneeli toimii ilman listaa */ })
      .finally(() => { if (!cancelled) setWatchLoaded(true); });

    return () => { cancelled = true; };
  }, [user?.userId, titleId]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const addWatch = () => run(async () => { setWatchItem(await addToWatchlist(titleId)); });
  const removeWatch = () => run(async () => {
    if (!watchItem) return;
    await removeFromWatchlist(watchItem.id);
    setWatchItem(null);
  });
  const changeStatus = (status: WatchStatus) => run(async () => {
    if (!watchItem) return;
    setWatchItem(await updateWatchStatus(watchItem.id, status));
  });

  async function handleAddEpisode(values: EpisodeRequest) {
    await addEpisode(titleId, values);
    setShowEpisodeForm(false);
    setSeason(values.seasonNumber);
    await load(false);
  }

  async function handleSubmitReview(rating: number, comment: string | null, existing?: ReviewDto) {
    if (existing) await updateReview(existing.id, { rating, comment });
    else await createReview(titleId, { rating, comment });
    setEditingReview(false);
    await load(false);
  }

  async function handleConfirm() {
    const action = confirm;
    if (!action) return;

    setBusy(true);
    setActionError(null);
    try {
      if (action.kind === "title") {
        await deleteTitle(titleId);
        navigate("/", { replace: true });
        return;
      }
      await deleteReview(action.id);
      setEditingReview(false);
      await load(false);
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  const goToLogin = () => navigate("/login", { state: { from: location.pathname } });

  if (state.status === "loading") {
    return (
      <main className="page">
        <div className="title-grid skeleton-grid">
          {[1, 2, 3].map((n) => <div className="skeleton-card" key={n}><i /><b /><span /></div>)}
        </div>
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="page">
        <EmptyState
          kind="search"
          title={state.code === 404 ? "Teosta ei löytynyt" : "Teoksen lataus epäonnistui"}
          text={state.message}
          action={
            <>
              <Button kind="secondary" onClick={() => navigate("/")}>Palaa katalogiin</Button>
              {state.code !== 404 && <Button onClick={() => void load(true)}>Yritä uudelleen</Button>}
            </>
          }
        />
      </main>
    );
  }

  const { title, reviews } = state;
  const isSeries = title.type === "Series";
  const canManage = !!user && (isAdmin || user.userId === title.createdByUserId);
  const myReview = user ? reviews.find((r) => r.userId === user.userId) : undefined;

  const seasons = [...new Set(title.episodes.map((e) => e.seasonNumber))].sort((a, b) => a - b);
  const activeSeason = season !== null && seasons.includes(season) ? season : seasons[0];
  const visibleEpisodes = title.episodes.filter((e) => e.seasonNumber === activeSeason);
  const nextEpisode = Math.max(0, ...visibleEpisodes.map((e) => e.episodeNumber)) + 1;

  const lengthText = isSeries
    ? seasons.length > 0 ? `${seasons.length} ${seasons.length === 1 ? "kausi" : "kautta"}` : null
    : title.runtimeMinutes ? `${title.runtimeMinutes} min` : null;

  return (
    <main className="title-page">
      <section className="title-hero">
        <Poster pos={posterPosition(title.id)} className="hero-poster" />
        <div className="title-overlay" />
        <div className="breadcrumbs">
          <Link to="/" style={{ color: "inherit" }}>Katalogi</Link> <span>/</span> {title.name}
        </div>
        <div className="title-intro">
          <div className="title-meta">
            <Badge tone={isSeries ? "teal" : "default"}>{typeLabels[title.type]}</Badge>
            <span>{title.releaseYear}</span>
            {lengthText && <span>{lengthText}</span>}
          </div>
          <h1>{title.name}</h1>
          <div className="genre-row">
            {title.genres.map((g) => <Badge tone="muted" key={g}>{g}</Badge>)}
          </div>
        </div>
        <div className="hero-rating">
          <small>KATSOJIEN ARVIO</small>
          <Stars value={title.average} />
          <span>{reviews.length === 1 ? "1 arvio" : `${reviews.length} arviota`}</span>
        </div>
      </section>

      <div className="detail-layout">
        <div className="detail-main">
          {actionError && (
            <div className="banner warning" role="alert">
              <div><b>{actionError}</b></div>
              <Button kind="ghost" onClick={() => setActionError(null)}>Sulje</Button>
            </div>
          )}

          <section>
            <div className="section-title"><h2>Näyttelijät</h2></div>
            {title.cast.length === 0 ? (
              <p>Näyttelijöitä ei ole vielä lisätty.</p>
            ) : (
              <div className="cast-list">
                {title.cast.map((c) => (
                  <div className="cast" key={c.actorId}>
                    <span>{initials(c.actorName)}</span>
                    <div><b>{c.actorName}</b><small>{c.characterName}</small></div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {isSeries && (
            <section>
              <div className="section-title">
                <div>
                  <h2>Jaksot</h2>
                  <span>{title.episodes.length === 1 ? "1 jakso" : `${title.episodes.length} jaksoa`}</span>
                </div>
                {canManage && !showEpisodeForm && (
                  <Button kind="secondary" icon="plus" onClick={() => setShowEpisodeForm(true)}>Lisää jakso</Button>
                )}
              </div>

              {showEpisodeForm && (
                <EpisodeForm
                  defaultSeason={activeSeason ?? 1}
                  defaultEpisode={nextEpisode}
                  onSubmit={handleAddEpisode}
                  onCancel={() => setShowEpisodeForm(false)}
                />
              )}

              {title.episodes.length === 0 ? (
                <p>Jaksoja ei ole vielä lisätty.</p>
              ) : (
                <>
                  <div className="season-tabs">
                    {seasons.map((s) => (
                      <button key={s} className={s === activeSeason ? "active" : ""} onClick={() => setSeason(s)}>
                        Kausi {s}
                      </button>
                    ))}
                  </div>
                  <div className="episodes">
                    {visibleEpisodes.map((e) => (
                      <div className="episode" key={e.id}>
                        <span>{String(e.episodeNumber).padStart(2, "0")}</span>
                        <div><b>{e.name}</b><small>{e.runtimeMinutes} min</small></div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          <section>
            <div className="section-title">
              <div>
                <h2>Arviot</h2>
                <span>{reviews.length === 1 ? "1 arvio" : `${reviews.length} arviota`}</span>
              </div>
            </div>
            {reviews.length === 0 ? (
              <EmptyState kind="user" title="Ei vielä arvioita" text="Ole ensimmäinen, joka jakaa mielipiteensä." />
            ) : (
              <div className="reviews">
                {reviews.map((r) => {
                  const own = !!user && r.userId === user.userId;
                  return (
                    <ReviewItem
                      key={r.id}
                      review={r}
                      canEdit={own}
                      canDelete={own || isAdmin}
                      onEdit={() => setEditingReview(true)}
                      onDelete={() => setConfirm({ kind: "review", id: r.id })}
                    />
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="detail-side">
          <div className="watch-panel">
            <span className="eyebrow">Oma katselutilanne</span>
            <h3>{watchItem ? "Katselulistallasi" : "Lisää katselulistalle"}</h3>
            {!user ? (
              <>
                <p>Kirjaudu sisään, niin voit seurata katselutilannettasi.</p>
                <Button onClick={goToLogin}>Kirjaudu</Button>
              </>
            ) : watchItem ? (
              <>
                <Select value={watchItem.status} onChange={(v) => changeStatus(v as WatchStatus)}>
                  {statusOrder.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                </Select>
                <div className="saved"><Icon name="check" size={15} /> Tallennettu katselulistalle</div>
                <Button kind="ghost" onClick={removeWatch} disabled={busy}>Poista listalta</Button>
              </>
            ) : (
              <Button icon="bookmark" onClick={addWatch} disabled={busy || !watchLoaded}>Lisää katselulistalle</Button>
            )}
          </div>

          <div className="review-form">
            <span className="eyebrow">Oma arviosi</span>
            <h3>Mitä pidit {isSeries ? "sarjasta" : "elokuvasta"}?</h3>
            {!user ? (
              <>
                <p>Kirjaudu sisään arvostellaksesi teoksen.</p>
                <Button onClick={goToLogin}>Kirjaudu</Button>
              </>
            ) : !watchLoaded ? (
              <p>Ladataan…</p>
            ) : editingReview && myReview ? (
              <ReviewForm
                initialRating={myReview.rating}
                initialComment={myReview.comment ?? ""}
                submitLabel="Tallenna muutokset"
                onSubmit={(rating, comment) => handleSubmitReview(rating, comment, myReview)}
                onCancel={() => setEditingReview(false)}
              />
            ) : myReview ? (
              <div className="state-note">
                <Icon name="check" size={16} />
                <span>Olet jo arvostellut tämän teoksen.</span>
              </div>
            ) : watchItem?.status === "Watched" ? (
              <ReviewForm submitLabel="Julkaise arvio" onSubmit={(rating, comment) => handleSubmitReview(rating, comment)} />
            ) : (
              <div className="disabled-example">
                <b>Arviointi lukittu</b>
                <p>Voit arvostella teoksen vasta, kun olet merkinnyt sen katsotuksi.</p>
              </div>
            )}
          </div>

        {canManage && (
            <>
              <Button kind="secondary" onClick={() => navigate(`/titles/${title.id}/edit`)}>Muokkaa teosta</Button>
              <Button kind="danger" icon="trash" onClick={() => setConfirm({ kind: "title" })}>Poista teos</Button>
            </>
          )}
        </aside>
      </div>

      {confirm && (
        <ConfirmDialog
          title={confirm.kind === "title" ? "Poistetaanko teos?" : "Poistetaanko arvio?"}
          text={confirm.kind === "title"
            ? "Teos ja siihen liittyvät arviot poistetaan pysyvästi. Toimintoa ei voi perua."
            : "Arvio poistetaan pysyvästi. Toimintoa ei voi perua."}
          confirmLabel={confirm.kind === "title" ? "Poista teos" : "Poista arvio"}
          busy={busy}
          onConfirm={() => void handleConfirm()}
          onCancel={() => setConfirm(null)}
        />
      )}
    </main>
  );
}