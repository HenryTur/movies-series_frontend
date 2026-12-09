import { useState, type ReactNode } from "react";

type Page = "components" | "login" | "catalog" | "title" | "add" | "watchlist" | "states";
type Status = "Suunniteltu" | "Katselen" | "Katsottu";

const titles = [
  { id: 1, name: "Hiljainen järvi", year: 2024, type: "Elokuva", rating: 4.6, reviews: 128, pos: "0% 0%" },
  { id: 2, name: "Revontulten alla", year: 2023, type: "Sarja", rating: 4.3, reviews: 86, pos: "100% 0%" },
  { id: 3, name: "Yön viimeinen valo", year: 2022, type: "Elokuva", rating: 4.1, reviews: 64, pos: "0% 100%" },
  { id: 4, name: "Meren muisti", year: 2024, type: "Sarja", rating: 4.8, reviews: 211, pos: "100% 100%" },
];

const Icon = ({ name, size = 18 }: { name: string; size?: number }) => {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    chevron: <path d="m7 10 5 5 5-5" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.7-4 3.3-6 8-6s7.3 2 8 6" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" /></>,
    bookmark: <path d="M6 4h12v17l-6-4-6 4z" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    film: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14M17 5v14M3 9h4M17 9h4M3 15h4M17 15h4" /></>,
  };
  return <svg aria-hidden="true" className="icon" fill="none" height={size} viewBox="0 0 24 24" width={size}>{paths[name]}</svg>;
};

function Button({ children, kind = "primary", onClick, icon }: { children: ReactNode; kind?: "primary" | "secondary" | "danger" | "ghost"; onClick?: () => void; icon?: string }) {
  return <button className={`button ${kind}`} onClick={onClick}>{icon && <Icon name={icon} size={17} />}{children}</button>;
}

function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "teal" | "muted" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function Stars({ value, small = false }: { value: number; small?: boolean }) {
  return <span className={`stars ${small ? "small" : ""}`} aria-label={`${value} tähteä`}><span>{"★★★★★"}</span><b>{value.toFixed(1)}</b></span>;
}

function Field({ label, placeholder, type = "text", hint, error }: { label: string; placeholder?: string; type?: string; hint?: string; error?: string }) {
  return <label className="field"><span>{label}</span><input className={error ? "has-error" : ""} placeholder={placeholder} type={type} />{hint && <small>{hint}</small>}{error && <small className="error-text">{error}</small>}</label>;
}

function Select({ label, value, onChange, children }: { label?: string; value?: string; onChange?: (v: string) => void; children: ReactNode }) {
  return <label className="field select-field">{label && <span>{label}</span>}<select value={value} onChange={(e) => onChange?.(e.target.value)}>{children}</select><Icon name="chevron" size={15} /></label>;
}

function EmptyState({ kind, title, text }: { kind: string; title: string; text: string }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name={kind} size={25} /></div><h3>{title}</h3><p>{text}</p><Button kind="secondary">Palaa katalogiin</Button></div>;
}

function Nav({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  return <header className="nav">
    <button className="brand" onClick={() => setPage("catalog")}><span className="brand-mark"><Icon name="film" size={19} /></span><span>Kino<span>kaari</span></span></button>
    <nav>
      <button className={page === "catalog" ? "active" : ""} onClick={() => setPage("catalog")}>Katalogi</button>
      <button className={page === "watchlist" ? "active" : ""} onClick={() => setPage("watchlist")}>Katselulista</button>
    </nav>
    <button className="user-menu" onClick={() => setPage("login")}><span className="avatar">AL</span><span className="user-copy"><b>aino.l</b><small>Oma tili</small></span><Icon name="chevron" size={15} /></button>
  </header>;
}

function Poster({ pos, className = "" }: { pos: string; className?: string }) {
  return <div className={`poster ${className}`} style={{ backgroundPosition: pos }}><span className="poster-shade" /></div>;
}

function TitleCard({ item, open }: { item: typeof titles[number]; open: () => void }) {
  return <article className="title-card" onClick={open} tabIndex={0}>
    <div className="poster-wrap"><Poster pos={item.pos} /><Badge tone={item.type === "Sarja" ? "teal" : "default"}>{item.type}</Badge><button className="save" aria-label="Tallenna katselulistalle"><Icon name="bookmark" size={18} /></button></div>
    <div className="card-copy"><p>{item.year}</p><h3>{item.name}</h3><div className="rating-row"><Stars small value={item.rating} /><span>{item.reviews} arviota</span></div></div>
  </article>;
}

function ComponentsPage({ openModal }: { openModal: () => void }) {
  return <main className="page components-page">
    <div className="page-heading"><div><span className="eyebrow">Käyttöliittymän perusta</span><h1>Komponenttikirjasto</h1><p>Kinokaaren yhtenäiset, saavutettavat rakennuspalikat.</p></div><Badge tone="teal">Versio 1.0</Badge></div>
    <section className="component-grid">
      <div className="showcase span-2"><h2>Painikkeet</h2><div className="row wrap"><Button icon="plus">Ensisijainen</Button><Button kind="secondary">Toissijainen</Button><Button kind="danger" icon="trash">Poista</Button><Button kind="ghost">Tekstipainike <Icon name="arrow" /></Button></div></div>
      <div className="showcase"><h2>Merkit ja arviot</h2><div className="row wrap"><Badge>Elokuva</Badge><Badge tone="teal">Sarja</Badge><Badge tone="muted">Draama</Badge></div><Stars value={4.6} /></div>
      <div className="showcase"><h2>Välilehdet</h2><div className="tabs"><button className="active">Kaikki</button><button>Elokuvat</button><button>Sarjat</button></div></div>
      <div className="showcase"><h2>Lomakekentät</h2><Field label="Käyttäjänimi" placeholder="Kirjoita käyttäjänimi" /><Select label="Tyyppi"><option>Kaikki tyypit</option><option>Elokuva</option><option>Sarja</option></Select></div>
      <div className="showcase"><h2>Palautteet</h2><div className="banner success"><Icon name="check" /><div><b>Teos lisättiin</b><span>Meren muisti on nyt katalogissa.</span></div><Icon name="close" /></div><div className="banner warning"><div><b>Sinulla ei ole oikeutta tähän toimintoon.</b></div></div></div>
      <div className="showcase card-demo"><h2>Kortti</h2><TitleCard item={titles[0]} open={() => {}} /></div>
      <div className="showcase modal-demo"><h2>Modaalinen ikkuna</h2><p>Vahvistusikkuna tuhoaville toiminnoille.</p><Button kind="danger" onClick={openModal}>Avaa esimerkki</Button></div>
      <div className="showcase span-2"><h2>Tyhjä tila</h2><EmptyState kind="bookmark" title="Katselulistasi on tyhjä" text="Lisää kiinnostavia teoksia ja löydä ne myöhemmin täältä." /></div>
    </section>
  </main>;
}

function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login");
  return <main className="auth-page">
    <section className="auth-art"><Poster pos="0% 0%" /><div className="auth-quote"><span className="eyebrow">Sinun tarinasi alkaa tästä</span><h1>Löydä seuraava<br />suosikkisi.</h1><p>Tallenna, arvioi ja jaa elämyksiä.</p></div></section>
    <section className="auth-form"><div className="auth-mobile-brand"><span className="brand-mark"><Icon name="film" /></span> Kinokaari</div><div className="form-shell"><span className="eyebrow">Tervetuloa takaisin</span><h2>{tab === "login" ? "Kirjaudu sisään" : "Luo käyttäjätili"}</h2><div className="tabs wide"><button className={tab === "login" ? "active" : ""} onClick={() => setTab("login")}>Kirjaudu</button><button className={tab === "register" ? "active" : ""} onClick={() => setTab("register")}>Rekisteröidy</button></div><form onSubmit={(e) => e.preventDefault()}><Field label="Käyttäjänimi" placeholder="esim. aino.l" />{tab === "register" && <Field label="Sähköposti" placeholder="aino@esimerkki.fi" type="email" />}<Field label="Salasana" placeholder="Vähintään 8 merkkiä" type="password" hint={tab === "register" ? "Käytä vähintään 8 merkkiä." : undefined} />{tab === "register" && <div className="inline-error">Salasanan tulee olla vähintään 8 merkkiä.</div>}<Button>{tab === "login" ? "Kirjaudu sisään" : "Luo tili"}</Button></form><p className="terms">Jatkamalla hyväksyt käyttöehdot ja tietosuojaselosteen.</p></div></section>
  </main>;
}

function CatalogPage({ openTitle, addTitle }: { openTitle: () => void; addTitle: () => void }) {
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

function TitlePage() {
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

function Review({ initials, name, rating, date, own }: { initials: string; name: string; rating: number; date: string; own?: boolean }) {
  return <article className="review"><span className="avatar">{initials}</span><div><div className="review-head"><div><b>{name}</b><Stars small value={rating} /></div><span>{date}</span></div><p>Upea ja tunnelmallinen sarja. Saariston maisemat ja hitaasti avautuva tarina pitivät otteessaan loppuun asti.</p><div className="review-actions">{own && <button>Muokkaa</button>}<button className="danger-text">Poista</button></div></div></article>;
}

function AddPage() {
  const [type, setType] = useState<"movie" | "series">("movie");
  return <main className="page narrow-page"><div className="page-heading"><div><span className="eyebrow">Katalogin hallinta</span><h1>Lisää uusi teos</h1><p>Täydennä teoksen perustiedot. Voit lisätä näyttelijät myöhemmin.</p></div></div><form className="add-form" onSubmit={(e) => e.preventDefault()}><div className="form-section"><span className="step">01</span><div><h2>Teoksen tyyppi</h2><p>Valitse lisäätkö elokuvan vai sarjan.</p></div><div className="type-toggle"><button className={type === "movie" ? "active" : ""} onClick={() => setType("movie")} type="button"><Icon name="film" />Elokuva</button><button className={type === "series" ? "active" : ""} onClick={() => setType("series")} type="button"><Icon name="film" />Sarja</button></div></div><div className="form-section"><span className="step">02</span><div><h2>Perustiedot</h2><p>Tiedot näkyvät teoksen omalla sivulla.</p></div><div className="fields"><Field label="Teoksen nimi" placeholder="Esim. Hiljainen järvi" /><div className="two-fields"><Field label="Julkaisuvuosi" placeholder="2025" type="number" />{type === "movie" && <Field label="Kesto (min)" placeholder="105" type="number" />}</div><Select label="Lajityypit"><option>Valitse yksi tai useampi</option><option>Draama</option><option>Jännitys</option></Select><div className="inline-error"><b>Sama teos on jo katalogissa.</b><span>Tarkista nimi ja julkaisuvuosi.</span></div></div></div><div className="form-actions"><Button kind="secondary">Peruuta</Button><Button>Lisää katalogiin</Button></div></form></main>;
}

function WatchlistPage() {
  const [tab, setTab] = useState("Kaikki");
  const [items, setItems] = useState(titles.slice(0, 3).map((t, i) => ({ ...t, status: ["Katsottu", "Katselen", "Suunniteltu"][i] as Status })));
  return <main className="page watch-page"><div className="page-heading"><div><span className="eyebrow">Oma kokoelma</span><h1>Katselulista</h1><p>Pidä kirjaa tarinoista, jotka odottavat vuoroaan.</p></div><div className="watch-count"><b>{items.length}</b><span>teosta<br />listalla</span></div></div><div className="tabs watch-tabs">{["Kaikki","Suunniteltu","Katselen","Katsottu"].map((t) => <button className={tab === t ? "active" : ""} key={t} onClick={() => setTab(t)}>{t}</button>)}</div><div className="watch-list">{items.filter((i) => tab === "Kaikki" || i.status === tab).map((item) => <article className="watch-row" key={item.id}><Poster pos={item.pos} /><div className="watch-title"><Badge tone={item.type === "Sarja" ? "teal" : "default"}>{item.type}</Badge><h3>{item.name}</h3><span>{item.year} · {item.type === "Sarja" ? "2 kautta" : "112 min"}</span></div><Select value={item.status} onChange={(v) => setItems(items.map((i) => i.id === item.id ? { ...i, status: v as Status } : i))}><option>Suunniteltu</option><option>Katselen</option><option>Katsottu</option></Select><button className="remove" aria-label="Poista katselulistalta" onClick={() => setItems(items.filter((i) => i.id !== item.id))}><Icon name="trash" /></button></article>)}{items.filter((i) => tab === "Kaikki" || i.status === tab).length === 0 && <EmptyState kind="bookmark" title="Ei teoksia tässä tilassa" text="Kun päivität teosten katselutilannetta, ne ilmestyvät tänne." />}</div></main>;
}

function StatesPage() {
  return <main className="page states-page"><div className="page-heading"><div><span className="eyebrow">Järjestelmäpalaute</span><h1>Virhe- ja tyhjätilat</h1><p>Selkeät viestit pitävät käyttäjän aina ajan tasalla.</p></div></div><div className="state-grid"><div className="state-card"><span>401</span><h2>Istunto vanheni</h2><p>Istunto vanheni, kirjaudu uudelleen.</p><Button>Kirjaudu</Button></div><div className="state-card"><span>403</span><div className="banner warning"><b>Sinulla ei ole oikeutta tähän toimintoon.</b></div></div><div className="state-card"><span>404</span><EmptyState kind="search" title="Teosta ei löytynyt" text="Teos on voitu poistaa tai osoite on virheellinen." /></div><div className="state-card"><span>409 / 422</span><Field label="Teoksen nimi" placeholder="Hiljainen järvi" error="Sama teos on jo katalogissa." /><div className="inline-error">Tarkista lomakkeen tiedot ja yritä uudelleen.</div></div><div className="state-card wide"><span>Tyhjät tilat</span><div className="empty-row"><EmptyState kind="film" title="Katalogi on vielä tyhjä" text="Lisää ensimmäinen teos katalogiin." /><EmptyState kind="user" title="Ei vielä arvioita" text="Ole ensimmäinen, joka jakaa mielipiteensä." /><EmptyState kind="bookmark" title="Katselulistasi on tyhjä" text="Tallenna kiinnostavat teokset myöhempää varten." /></div></div></div></main>;
}

function Modal({ close }: { close: () => void }) {
  return <div className="modal-backdrop" onClick={close}><div className="modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={close}><Icon name="close" /></button><div className="danger-icon"><Icon name="trash" /></div><span className="eyebrow">Vahvista toiminto</span><h2>Poistetaanko teos?</h2><p>Teos ja siihen liittyvät arviot poistetaan pysyvästi. Toimintoa ei voi perua.</p><div className="modal-actions"><Button kind="secondary" onClick={close}>Peruuta</Button><Button kind="danger" onClick={close}>Poista teos</Button></div></div></div>;
}

export default function App() {
  const [page, setPage] = useState<Page>("components");
  const [modal, setModal] = useState(false);
  const labels: Record<Page, string> = { components: "Komponentit", login: "Kirjaudu", catalog: "Katalogi", title: "Teoksen sivu", add: "Lisää teos", watchlist: "Katselulista", states: "Tilat" };
  return <div className="app">
    <div className="prototype-bar"><span>Kinokaari <b>UI-esikatselu</b></span><div>{(Object.keys(labels) as Page[]).map((p) => <button className={page === p ? "active" : ""} key={p} onClick={() => setPage(p)}>{labels[p]}</button>)}</div><Select value={page} onChange={(v) => setPage(v as Page)}>{(Object.keys(labels) as Page[]).map((p) => <option value={p} key={p}>{labels[p]}</option>)}</Select></div>
    {page !== "login" && <Nav page={page} setPage={setPage} />}
    {page === "components" && <ComponentsPage openModal={() => setModal(true)} />}
    {page === "login" && <LoginPage />}
    {page === "catalog" && <CatalogPage openTitle={() => setPage("title")} addTitle={() => setPage("add")} />}
    {page === "title" && <TitlePage />}
    {page === "add" && <AddPage />}
    {page === "watchlist" && <WatchlistPage />}
    {page === "states" && <StatesPage />}
    {modal && <Modal close={() => setModal(false)} />}
  </div>;
}
