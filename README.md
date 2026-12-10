# Magic Card Catalog

A responsive card search experience for Magic: The Gathering, built with React
and powered by Scryfall.

## Features

- Search cards by name with sanitized, normalized API data
- Advanced filters for card text, type, mana, colors, rarity, set, format,
  stats, artist, language, printing traits, and price
- Responsive card catalog with name, rarity, and set sorting
- Accessible card-detail dialog
- Alternate printings and image-size links
- Marketplace purchase links for available printings
- URL-backed searches, removable filter chips, and paginated results
- Loading, empty, and error states
- Graceful fallbacks for cards without artwork
- Reduced-motion support

## Development

```bash
npm install
npm start
```

The app runs at `http://localhost:3000`.

## Validation

```bash
npm test -- --watchAll=false
npm run build
```
