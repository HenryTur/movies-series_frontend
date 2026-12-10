import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge, Button, EmptyState, Field, Icon, Poster, Select, Stars } from "../components/ui";

type Status = "Suunniteltu" | "Katselen" | "Katsottu";

const titles = [
  { id: 1, name: "Hiljainen järvi", year: 2024, type: "Elokuva", rating: 4.6, reviews: 128, pos: "0% 0%" },
  { id: 2, name: "Revontulten alla", year: 2023, type: "Sarja", rating: 4.3, reviews: 86, pos: "100% 0%" },
  { id: 3, name: "Yön viimeinen valo", year: 2022, type: "Elokuva", rating: 4.1, reviews: 64, pos: "0% 100%" },
  { id: 4, name: "Meren muisti", year: 2024, type: "Sarja", rating: 4.8, reviews: 211, pos: "100% 100%" },
];

function TitleCard({ item, open }: { item: typeof titles[number]; open: () => void }) {
  return <article className="title-card" onClick={open} tabIndex={0}>
    <div className="poster-wrap"><Poster pos={item.pos} /><Badge tone={item.type === "Sarja" ? "teal" : "default"}>{item.type}</Badge><button className="save" aria-label="Tallenna katselulistalle"><Icon name="bookmark" size={18} /></button></div>
    <div className="card-copy"><p>{item.year}</p><h3>{item.name}</h3><div className="rating-row"><Stars small value={item.rating} /><span>{item.reviews} arviota</span></div></div>
  </article>;
}

export function CatalogPage() {
  const navigate = useNavigate();
  const openTitle = () => navigate("/title");
  const addTitle = () => navigate("/add");
  return <main className="page catalog-page">
    <div className="hero-heading"><div><span className="eyebrow">Suositut juuri nyt</span><h1>Hyvät tarinat<br /><i>jäävät mieleen.</i></h1></div><p>Tutki elokuvia ja sarjoja, löydä uusia suosikkeja ja jaa oma arviosi.</p></div>
    <div className="catalog-tools"><label className="search"><Icon name="search" /><input placeholder="Hae nimellä..." /></label><Select><option>Kaikki tyypit</option><option>Elokuva</option><option>Sarja</option></Select><Select><option>Kaikki lajityypit</option><option>Draama</option><option>Jännitys</option><option>Dokumentti</option></Select><Button icon="plus" onClick={addTitle}>Lisää teos</Button></div>
    <div className="section-title"><div><h2>Katalogi</h2><span>24 teosta</span></div><button>Uusimmat ensin <Icon name="chevron" size={14} /></button></div>
    <div className="title-grid">{titles.map((t) => <TitleCard item={t} key={t.id} open={openTitle} />)}</div>
    <section className="skeleton-section"><div className="section-title"><h2>Lataustila</h2></div><div className="title-grid skeleton-grid">{[1,2,3,4].map((n) => <div className="skeleton-card" key={n}><i /><b /><span /></div>)}</div></section>
  </main>;
}

function Episode({ number, title, time }: { number: string; title: string; time: string }) {
  return <div className="episode"><span>{number}</span><div><b>{title}</b><small>{time}</small></div><button aria-label="Avaa jakso"><Icon name="arrow" /></button></div>;
}

function Review({ initials, name, rating, date, own }: { initials: string; name: string; rating: number; date: string; own?: boolean }) {
  return <article className="review"><span className="avatar">{initials}</span><div><div className="review-head"><div><b>{name}</b><Stars small value={rating} /></div><span>{date}</span></div><p>Upea ja tunnelmallinen sarja. Saariston maisemat ja hitaasti avautuva tarina pitivät otteessaan loppuun asti.</p><div className="review-actions">{own && <button>Muokkaa</button>}<button className="danger-text">Poista</button></div></div></article>;
}

export function TitlePage() {
  const [status, setStatus] = useState<Status>("Katsottu");
  const [season, setSeason] = useState(1);
  return <main className="title-page">
    <section className="title-hero"><Poster pos="100% 100%" className="hero-poster" /><div className="title-overlay" /><div className="breadcrumbs">Katalogi <span>/</span> Meren muisti</div><div className="title-intro"><div className="title-meta"><Badge tone="teal">Sarja</Badge><span>2024</span><span>2 kautta</span></div><h1>Meren muisti</h1><p>Kun vanha majakka syttyy vuosikymmenten jälkeen, saariston asukkaiden vaietut muistot alkavat nousta pintaan.</p><div className="genre-row"><Badge tone="muted">Draama</Badge><Badge tone="muted">Mysteeri</Badge><Badge tone="muted">Pohjoismainen</Badge></div></div><div className="hero-rating"><small>KATSOJIEN ARVIO</small><Stars value={4.8} /><span>211 arviota</span></div></section>
    <div className="detail-layout">
      <div className="detail-main">
        <section><div className="section-title"><h2>Näyttelijät</h2></div><div className="cast-list">{[["EK","Elina Kallio","Saara"],["JL","Joonas Laine","Mikko"],["AM","Asta Mäkelä","Helmi"]].map((a) => <div className="cast" key={a[1]}><span>{a[0]}</span><div><b>{a[1]}</b><small>{a[2]}</small></div></div>)}</div></section>
        <section><div className="section-title"><div><h2>Jaksot</h2><span>14 jaksoa</span></div><Button kind="secondary" icon="plus">Lisää jakso</Button></div><div className="season-tabs"><button className={season === 1 ? "active" : ""} onClick={() => setSeason(1)}>Kausi 1</button><button className={season === 2 ? "active" : ""} onClick={() => setSeason(2)}>Kausi 2</button></div><div className="episodes"><Episode number="01" title={season === 1 ? "Majakan valo" : "Paluu"} time="48 min" /><Episode number="02" title="Syvänteen ääni" time="52 min" /><Episode number="03" title="Vieraat rannalla" time="46 min" /></div></section>
        <section><div className="section-title"><div><h2>Arviot</h2><span>211 arviota</span></div><button className="text-link">Näytä kaikki <Icon name="arrow" /></button></div><div className="reviews"><Review initials="AL" name="aino.l" rating={5} date="12.6.2025" own /><Review initials="MK" name="mikko92" rating={4} date="8.6.2025" /></div></section>
      </div>
      <aside className="detail-side">
        <div className="watch-panel"><span className="eyebrow">Oma katselutilanne</span><h3>Lisää katselulistalle</h3><Select value={status} onChange={(v) => setStatus(v as Status)}><option>Suunniteltu</option><option>Katselen</option><option>Katsottu</option></Select><div className="saved"><Icon name="check" size={15} /> Tallennettu katselulistalle</div></div>
        <div className="review-form"><span className="eyebrow">Oma arviosi</span><h3>Mitä pidit sarjasta?</h3><div className="star-picker">★★★★★</div><label className="field"><span>Kommentti</span><textarea placeholder="Kirjoita arviosi..." /></label><Button>Julkaise arvio</Button><div className="state-note"><Icon name="check" size={16} /><span>Olet jo arvostellut tämän teoksen.</span></div><div className="disabled-example"><b>Arviointi lukittu</b><p>Voit arvostella teoksen vasta, kun olet merkinnyt sen katsotuksi.</p></div></div>
        <Button kind="danger" icon="trash">Poista teos</Button>
      </aside>
    </div>
  </main>;
}

export function AddPage() {
  const [type, setType] = useState<"movie" | "series">("movie");
  return <main className="page narrow-page"><div className="page-heading"><div><span className="eyebrow">Katalogin hallinta</span><h1>Lisää uusi teos</h1><p>Täydennä teoksen perustiedot. Voit lisätä näyttelijät myöhemmin.</p></div></div><form className="add-form" onSubmit={(e) => e.preventDefault()}><div className="form-section"><span className="step">01</span><div><h2>Teoksen tyyppi</h2><p>Valitse lisäätkö elokuvan vai sarjan.</p></div><div className="type-toggle"><button className={type === "movie" ? "active" : ""} onClick={() => setType("movie")} type="button"><Icon name="film" />Elokuva</button><button className={type === "series" ? "active" : ""} onClick={() => setType("series")} type="button"><Icon name="film" />Sarja</button></div></div><div className="form-section"><span className="step">02</span><div><h2>Perustiedot</h2><p>Tiedot näkyvät teoksen omalla sivulla.</p></div><div className="fields"><Field label="Teoksen nimi" placeholder="Esim. Hiljainen järvi" /><div className="two-fields"><Field label="Julkaisuvuosi" placeholder="2025" type="number" />{type === "movie" && <Field label="Kesto (min)" placeholder="105" type="number" />}</div><Select label="Lajityypit"><option>Valitse yksi tai useampi</option><option>Draama</option><option>Jännitys</option></Select><div className="inline-error"><b>Sama teos on jo katalogissa.</b><span>Tarkista nimi ja julkaisuvuosi.</span></div></div></div><div className="form-actions"><Button kind="secondary">Peruuta</Button><Button>Lisää katalogiin</Button></div></form></main>;
}

export function WatchlistPage() {
  const [tab, setTab] = useState("Kaikki");
  const [items, setItems] = useState(titles.slice(0, 3).map((t, i) => ({ ...t, status: ["Katsottu", "Katselen", "Suunniteltu"][i] as Status })));
  return <main className="page watch-page"><div className="page-heading"><div><span className="eyebrow">Oma kokoelma</span><h1>Katselulista</h1><p>Pidä kirjaa tarinoista, jotka odottavat vuoroaan.</p></div><div className="watch-count"><b>{items.length}</b><span>teosta<br />listalla</span></div></div><div className="tabs watch-tabs">{["Kaikki","Suunniteltu","Katselen","Katsottu"].map((t) => <button className={tab === t ? "active" : ""} key={t} onClick={() => setTab(t)}>{t}</button>)}</div><div className="watch-list">{items.filter((i) => tab === "Kaikki" || i.status === tab).map((item) => <article className="watch-row" key={item.id}><Poster pos={item.pos} /><div className="watch-title"><Badge tone={item.type === "Sarja" ? "teal" : "default"}>{item.type}</Badge><h3>{item.name}</h3><span>{item.year} · {item.type === "Sarja" ? "2 kautta" : "112 min"}</span></div><Select value={item.status} onChange={(v) => setItems(items.map((i) => i.id === item.id ? { ...i, status: v as Status } : i))}><option>Suunniteltu</option><option>Katselen</option><option>Katsottu</option></Select><button className="remove" aria-label="Poista katselulistalta" onClick={() => setItems(items.filter((i) => i.id !== item.id))}><Icon name="trash" /></button></article>)}{items.filter((i) => tab === "Kaikki" || i.status === tab).length === 0 && <EmptyState kind="bookmark" title="Ei teoksia tässä tilassa" text="Kun päivität teosten katselutilannetta, ne ilmestyvät tänne." action={<Button kind="secondary">Palaa katalogiin</Button>} />}</div></main>;
}

export function Modal({ close }: { close: () => void }) {
  return <div className="modal-backdrop" onClick={close}><div className="modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={close}><Icon name="close" /></button><div className="danger-icon"><Icon name="trash" /></div><span className="eyebrow">Vahvista toiminto</span><h2>Poistetaanko teos?</h2><p>Teos ja siihen liittyvät arviot poistetaan pysyvästi. Toimintoa ei voi perua.</p><div className="modal-actions"><Button kind="secondary" onClick={close}>Peruuta</Button><Button kind="danger" onClick={close}>Poista teos</Button></div></div></div>;
}