# International Department of FILES — Jonas Kûhn Archiv

Statische Web-Bibliothek im behördlichen Editorial-Designsystem (Next.js 16 Static Export, TypeScript, Tailwind CSS v4) für GitHub Pages (`https://jonaskuhn6777-crypto.github.io/`).

> **Einordnung:** Hinweise zum rein fiktiven Charakter unter [`/disclaimer/`](src/app/disclaimer/page.tsx).

## Funktionen

- **Automatische Signaturvergabe:** Jede Akte und jeder Datei-Upload erhält eine zufällige Archivnummer im Format `NNNNNNNNNNNNNN-XXXX.pdf`.
- **Volltextsuche & PDF-Extraktion im Browser:** Durchsucht Titel, Kurzfassungen, Markdown-Texte, Schlagwörter, Aktenzeichen und Inhalte hochgeladener Dokumente (`.pdf`, `.md`, `.txt`, `.csv`, `.json`) diakritik-tolerant (`Kuhn` findet `Kûhn`). Neue Einreichungen und hochgeladene PDFs werden persistent im Browser (`IndexedDB`) gespeichert.
- **Karten- & Registeransicht:** Live-Kategorie-Zähler, Umschalter zwischen Karten und Register-Tabelle, Inline-Bearbeitung (`Bearbeiten`), Löschen und direkter PDF-Export (`pdf-lib`).
- **SEO- & KI-Crawler-Schnittstellen:** Vor-generierte Dateien in `public/` (`robots.txt`, `sitemap.xml`, `sitemap_index.xml`, `llms.txt`, `.well-known/llms.txt`, `llms-full.txt`, `feed.xml`, `feed.json`, `pdfs/*.pdf`, `raw/*.md`, Schema.org JSON-LD).

## Lokal entwickeln & bauen

```bash
npm install
npm run dev
```

Statischen Export (`./out`) erzeugen:

```bash
npm run typecheck
npm run build
```

## GitHub Pages Deployment

Push auf `main` löst automatisch `.github/workflows/deploy.yml` aus und veröffentlicht `./out` über GitHub Actions auf `https://jonaskuhn6777-crypto.github.io/`.
