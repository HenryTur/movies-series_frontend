# Elokuva- ja sarjakatalogin käyttöliittymä

React-käyttöliittymä elokuva- ja sarjakatalogille. Käyttää `movies-series_csharp`-repositorion ASP.NET Core -rajapintaa. Käyttöliittymän ulkoasun pohja on tehty Figma Make -työkalulla ja kytketty todelliseen rajapintaan käsin.

**Teknologiat:** React 19, TypeScript, Vite, Tailwind, React Router.

## Käynnistys

Backendin pitää olla käynnissä

```bash
npm install
```

Luo tiedosto `.env.development`:

```
VITE_API_URL=http://localhost:<backendin portti>
```

```bash
npm run dev
```

Sovellus aukeaa osoitteessa `http://localhost:8443`. Osoitteen pitää olla backendin `Cors:AllowedOrigins`-listassa, ja backend pitää käynnistää uudelleen listan muutoksen jälkeen. Muutettuasi `.env.development`-tiedostoa käynnistä myös frontend uudelleen.
