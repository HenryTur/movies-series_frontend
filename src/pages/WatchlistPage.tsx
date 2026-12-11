import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { errorMessage } from "../api/client";
import { posterPosition, statusLabels, statusOrder, typeLabels } from "../api/mappings";
import type { WatchlistItemDto, WatchStatus } from "../api/types";
import { getWatchlist, removeFromWatchlist, updateWatchStatus } from "../api/watchlist";
import { Badge, Button, EmptyState, Icon, Poster, Select } from "../components/ui";

type Tab = "all" | WatchStatus;

export function WatchlistPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<WatchlistItemDto[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<number>>(new Set());
  const [tab, setTab] = useState<Tab>("all");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    setLoadError(null);

    getWatchlist()
      .then((data) => { if (!cancelled) setItems(data); })
      .catch((err) => { if (!cancelled) setLoadError(errorMessage(err)); });

    return () => { cancelled = true; };
  }, [attempt]);

  async function withBusy(id: number, action: () => Promise<void>) {
    setBusyIds((prev) => new Set(prev).add(id));
    setActionError(null);
    try {
      await action();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  const changeStatus = (item: WatchlistItemDto, status: WatchStatus) =>
    withBusy(item.id, async () => {
      const updated = await updateWatchStatus(item.id, status);
      setItems((current) => current?.map((i) => (i.id === updated.id ? updated : i)) ?? current);
    });

  const remove = (item: WatchlistItemDto) =>
    withBusy(item.id, async () => {
      await removeFromWatchlist(item.id);
      setItems((current) => current?.filter((i) => i.id !== item.id) ?? current);
    });

  if (loadError) {
    return (
      <main className="page watch-page">
        <div className="banner warning" role="alert">
          <div><b>{loadError}</b></div>
          <Button kind="secondary" onClick={() => setAttempt((n) => n + 1)}>Yritä uudelleen</Button>
        </div>
      </main>
    );
  }

  if (!items) {
    return (
      <main className="page watch-page">
        <div className="title-grid skeleton-grid">
          {[1, 2, 3].map((n) => <div className="skeleton-card" key={n}><i /><b /><span /></div>)}
        </div>
      </main>
    );
  }

  const countOf = (status: WatchStatus) => items.filter((i) => i.status === status).length;
  const visible = tab === "all" ? items : items.filter((i) => i.status === tab);

  return (
    <main className="page watch-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Oma kokoelma</span>
          <h1>Katselulista</h1>
          <p>Pidä kirjaa tarinoista, jotka odottavat vuoroaan.</p>
        </div>
        <div className="watch-count"><b>{items.length}</b><span>teosta<br />listalla</span></div>
      </div>

      {actionError && (
        <div className="banner warning" role="alert">
          <div><b>{actionError}</b></div>
          <Button kind="ghost" onClick={() => setActionError(null)}>Sulje</Button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          kind="bookmark"
          title="Katselulistasi on tyhjä"
          text="Tallenna kiinnostavat teokset myöhempää varten."
          action={<Button onClick={() => navigate("/")}>Selaa katalogia</Button>}
        />
      ) : (
        <>
          <div className="tabs watch-tabs">
            <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
              Kaikki ({items.length})
            </button>
            {statusOrder.map((s) => (
              <button key={s} className={tab === s ? "active" : ""} onClick={() => setTab(s)}>
                {statusLabels[s]} ({countOf(s)})
              </button>
            ))}
          </div>

          <div className="watch-list">
            {visible.length === 0 ? (
              <EmptyState
                kind="bookmark"
                title="Ei teoksia tässä tilassa"
                text="Kun päivität teosten katselutilannetta, ne ilmestyvät tänne."
              />
            ) : (
              visible.map((item) => (
                <article className="watch-row" key={item.id}>
                  <Poster pos={posterPosition(item.titleId)} />
                  <div className="watch-title">
                    <Badge tone={item.type === "Series" ? "teal" : "default"}>{typeLabels[item.type]}</Badge>
                    <h3><Link to={`/titles/${item.titleId}`}>{item.titleName}</Link></h3>
                    <span>{item.releaseYear}</span>
                  </div>
                  <Select value={item.status} onChange={(v) => void changeStatus(item, v as WatchStatus)}>
                    {statusOrder.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                  </Select>
                  <button
                    className="remove"
                    aria-label="Poista katselulistalta"
                    disabled={busyIds.has(item.id)}
                    onClick={() => void remove(item)}
                  >
                    <Icon name="trash" />
                  </button>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </main>
  );
}