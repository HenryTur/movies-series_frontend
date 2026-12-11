import { useState } from "react";
import { Badge, Button, EmptyState, Field, Icon, Poster, Select } from "../components/ui";

type Status = "Suunniteltu" | "Katselen" | "Katsottu";

const titles = [
  { id: 1, name: "Hiljainen järvi", year: 2024, type: "Elokuva", rating: 4.6, reviews: 128, pos: "0% 0%" },
  { id: 2, name: "Revontulten alla", year: 2023, type: "Sarja", rating: 4.3, reviews: 86, pos: "100% 0%" },
  { id: 3, name: "Yön viimeinen valo", year: 2022, type: "Elokuva", rating: 4.1, reviews: 64, pos: "0% 100%" },
  { id: 4, name: "Meren muisti", year: 2024, type: "Sarja", rating: 4.8, reviews: 211, pos: "100% 100%" },
];







export function AddPage() {
  const [type, setType] = useState<"movie" | "series">("movie");
  return <main className="page narrow-page"><div className="page-heading"><div><span className="eyebrow">Katalogin hallinta</span><h1>Lisää uusi teos</h1><p>Täydennä teoksen perustiedot. Voit lisätä näyttelijät myöhemmin.</p></div></div><form className="add-form" onSubmit={(e) => e.preventDefault()}><div className="form-section"><span className="step">01</span><div><h2>Teoksen tyyppi</h2><p>Valitse lisäätkö elokuvan vai sarjan.</p></div><div className="type-toggle"><button className={type === "movie" ? "active" : ""} onClick={() => setType("movie")} type="button"><Icon name="film" />Elokuva</button><button className={type === "series" ? "active" : ""} onClick={() => setType("series")} type="button"><Icon name="film" />Sarja</button></div></div><div className="form-section"><span className="step">02</span><div><h2>Perustiedot</h2><p>Tiedot näkyvät teoksen omalla sivulla.</p></div><div className="fields"><Field label="Teoksen nimi" placeholder="Esim. Hiljainen järvi" /><div className="two-fields"><Field label="Julkaisuvuosi" placeholder="2025" type="number" />{type === "movie" && <Field label="Kesto (min)" placeholder="105" type="number" />}</div><Select label="Lajityypit"><option>Valitse yksi tai useampi</option><option>Draama</option><option>Jännitys</option></Select><div className="inline-error"><b>Sama teos on jo katalogissa.</b><span>Tarkista nimi ja julkaisuvuosi.</span></div></div></div><div className="form-actions"><Button kind="secondary">Peruuta</Button><Button>Lisää katalogiin</Button></div></form></main>;
}

export function WatchlistPage() {
  const [tab, setTab] = useState("Kaikki");
  const [items, setItems] = useState(titles.slice(0, 3).map((t, i) => ({ ...t, status: ["Katsottu", "Katselen", "Suunniteltu"][i] as Status })));
  return <main className="page watch-page"><div className="page-heading"><div><span className="eyebrow">Oma kokoelma</span><h1>Katselulista</h1><p>Pidä kirjaa tarinoista, jotka odottavat vuoroaan.</p></div><div className="watch-count"><b>{items.length}</b><span>teosta<br />listalla</span></div></div><div className="tabs watch-tabs">{["Kaikki","Suunniteltu","Katselen","Katsottu"].map((t) => <button className={tab === t ? "active" : ""} key={t} onClick={() => setTab(t)}>{t}</button>)}</div><div className="watch-list">{items.filter((i) => tab === "Kaikki" || i.status === tab).map((item) => <article className="watch-row" key={item.id}><Poster pos={item.pos} /><div className="watch-title"><Badge tone={item.type === "Sarja" ? "teal" : "default"}>{item.type}</Badge><h3>{item.name}</h3><span>{item.year} · {item.type === "Sarja" ? "2 kautta" : "112 min"}</span></div><Select value={item.status} onChange={(v) => setItems(items.map((i) => i.id === item.id ? { ...i, status: v as Status } : i))}><option>Suunniteltu</option><option>Katselen</option><option>Katsottu</option></Select><button className="remove" aria-label="Poista katselulistalta" onClick={() => setItems(items.filter((i) => i.id !== item.id))}><Icon name="trash" /></button></article>)}{items.filter((i) => tab === "Kaikki" || i.status === tab).length === 0 && <EmptyState kind="bookmark" title="Ei teoksia tässä tilassa" text="Kun päivität teosten katselutilannetta, ne ilmestyvät tänne." action={<Button kind="secondary">Palaa katalogiin</Button>} />}</div></main>;
}

