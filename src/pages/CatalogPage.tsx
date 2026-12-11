import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { errorMessage } from "../api/client";
import { typeLabels } from "../api/mappings";
import { getGenres, getTitles } from "../api/titles";
import type { GenreDto, PagedResult, TitleListItem, TitleType, WatchlistItemDto } from "../api/types";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "../api/watchlist";
import { useAuth } from "../auth/AuthContext";
import { TitleCard } from "../components/TitleCard";
import { Button, EmptyState, Icon, Select } from "../components/ui";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

const PAGE_SIZE = 12;

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: PagedResult<TitleListItem> };

export function CatalogPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();

  const urlSearch = params.get("q") ?? "";
  const rawType = params.get("type");
  const type: TitleType | "" = rawType === "Movie" || rawType === "Series" ? rawType : "";
  const rawGenre = params.get("genre") ?? "";
  const genreId = /^\d+$/.test(rawGenre) ? rawGenre : "";
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "", 10) || 1);

  const [searchText, setSearchText] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(searchText.trim(), 350);
  const [genres, setGenres] = useState<GenreDto[]>([]);
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  // Käyttäjän katselulista (titleId -> merkintä) kirjanmerkkipainikkeita varten
  const [watchMap, setWatchMap] = useState<Map<number, WatchlistItemDto>>(new Map());
  const [savingIds, setSavingIds] = useState<Set<number>>(new Set());
  const [actionError, setActionError] = useState<string | null>(null);

  function updateParams(changes: Record<string, string>, replace = false) {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace });
  }

  function clearFilters() {
    setSearchText("");
    setParams({}, { replace: true });
  }

  useEffect(() => {
    if (debouncedSearch !== urlSearch) updateParams({ q: debouncedSearch, page: "" }, true);
  }, [debouncedSearch]);

  useEffect(() => {
    getGenres().then(setGenres).catch(() => { /* suodatin toimii ilman lajityyppejä */ });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });

    getTitles({ search: urlSearch, type, genreId, page, pageSize: PAGE_SIZE })
      .then((data) => { if (!cancelled) setState({ status: "ok", data }); })
      .catch((err) => { if (!cancelled) setState({ status: "error", message: errorMessage(err) }); });

    return () => { cancelled = true; };
  }, [urlSearch, type, genreId, page, reloadKey]);

  useEffect(() => {
    if (state.status === "ok" && state.data.items.length === 0 && state.data.totalCount > 0 && page > 1) {
      updateParams({ page: "" }, true);
    }
  }, [state]);

  // Katselulista haetaan kirjautuneelle käyttäjälle
  useEffect(() => {
    let cancelled = false;
    setWatchMap(new Map());

    if (!user) return;

    getWatchlist()
      .then((items) => { if (!cancelled) setWatchMap(new Map(items.map((i) => [i.titleId, i]))); })
      .catch(() => { /* kirjanmerkit näkyvät tallentamattomina */ });

    return () => { cancelled = true; };
  }, [user?.userId]);

  async function toggleSave(titleId: number) {
    if (!user) {
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    if (savingIds.has(titleId)) return;

    setSavingIds((prev) => new Set(prev).add(titleId));
    setActionError(null);
    try {
      const existing = watchMap.get(titleId);
      if (existing) {
        await removeFromWatchlist(existing.id);
        setWatchMap((prev) => {
          const next = new Map(prev);
          next.delete(titleId);
          return next;
        });
      } else {
        const created = await addToWatchlist(titleId);
        setWatchMap((prev) => new Map(prev).set(titleId, created));
      }
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(titleId);
        return next;
      });
    }
  }

  const hasFilters = urlSearch !== "" || type !== "" || genreId !== "";

  return (
    <main className="page catalog-page">
      <div className="hero-heading">
        <div>
          <span className="eyebrow">Suositut juuri nyt</span>
          <h1>Hyvät tarinat<br /><i>jäävät mieleen.</i></h1>
        </div>
        <p>Tutki elokuvia ja sarjoja, löydä uusia suosikkeja ja jaa oma arviosi.</p>
      </div>

      <div className="catalog-tools">
        <label className="search">
          <Icon name="search" />
          <input placeholder="Hae nimellä..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        </label>
        <Select value={type} onChange={(v) => updateParams({ type: v, page: "" })}>
          <option value="">Kaikki tyypit</option>
          <option value="Movie">{typeLabels.Movie}</option>
          <option value="Series">{typeLabels.Series}</option>
        </Select>
        <Select value={genreId} onChange={(v) => updateParams({ genre: v, page: "" })}>
          <option value="">Kaikki lajityypit</option>
          {genres.map((g) => <option key={g.id} value={String(g.id)}>{g.name}</option>)}
        </Select>
        {user && <Button icon="plus" onClick={() => navigate("/add")}>Lisää teos</Button>}
      </div>

      {actionError && (
        <div className="banner warning" role="alert">
          <div><b>{actionError}</b></div>
          <Button kind="ghost" onClick={() => setActionError(null)}>Sulje</Button>
        </div>
      )}

      <div className="section-title">
        <div>
          <h2>Katalogi</h2>
          {state.status === "ok" && (
            <span>{state.data.totalCount === 1 ? "1 teos" : `${state.data.totalCount} teosta`}</span>
          )}
        </div>
      </div>

      {state.status === "loading" && (
        <div className="title-grid skeleton-grid">
          {Array.from({ length: 8 }, (_, n) => (
            <div className="skeleton-card" key={n}><i /><b /><span /></div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div className="banner warning">
          <div><b>{state.message}</b></div>
          <Button kind="secondary" onClick={() => setReloadKey((k) => k + 1)}>Yritä uudelleen</Button>
        </div>
      )}

      {state.status === "ok" && state.data.items.length > 0 && (
        <>
          <div className="title-grid">
            {state.data.items.map((item) => (
              <TitleCard
                item={item}
                key={item.id}
                saved={watchMap.has(item.id)}
                saving={savingIds.has(item.id)}
                onToggleSave={() => void toggleSave(item.id)}
              />
            ))}
          </div>

          {state.data.totalCount > PAGE_SIZE && (
            <div className="pagination">
              <Button kind="secondary" disabled={page <= 1} onClick={() => updateParams({ page: String(page - 1) })}>
                Edellinen
              </Button>
              <span>Sivu {page} / {Math.ceil(state.data.totalCount / PAGE_SIZE)}</span>
              <Button
                kind="secondary"
                disabled={page >= Math.ceil(state.data.totalCount / PAGE_SIZE)}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                Seuraava
              </Button>
            </div>
          )}
        </>
      )}

      {state.status === "ok" && state.data.items.length === 0 && state.data.totalCount === 0 && (
        hasFilters ? (
          <EmptyState
            kind="search"
            title="Ei hakua vastaavia teoksia"
            text="Kokeile toista hakusanaa tai poista suodattimet."
            action={<Button kind="secondary" onClick={clearFilters}>Tyhjennä haku</Button>}
          />
        ) : (
          <EmptyState
            kind="film"
            title="Katalogi on vielä tyhjä"
            text="Lisää ensimmäinen teos katalogiin."
            action={user ? <Button onClick={() => navigate("/add")}>Lisää teos</Button> : undefined}
          />
        )
      )}
    </main>
  );
}