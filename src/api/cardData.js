const SCRYFALL_API = 'https://api.scryfall.com';

const removeControlCharacters = (value) =>
  [...value]
    .filter((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint >= 32 && codePoint !== 127;
    })
    .join('');

const removeMultilineControlCharacters = (value) =>
  [...value]
    .filter((character) => {
      const codePoint = character.codePointAt(0);
      return (
        codePoint === 10 ||
        (codePoint >= 32 &&
        codePoint !== 127 &&
        ![8, 11, 12, 14].includes(codePoint))
      );
    })
    .join('');

const cleanText = (value) => {
  if (typeof value !== 'string') return '';

  return removeControlCharacters(value)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const cleanMultilineText = (value) => {
  if (typeof value !== 'string') return '';

  return removeMultilineControlCharacters(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
};

const getCardFaces = (card) =>
  Array.isArray(card.card_faces)
    ? card.card_faces.map((face) => ({
        name: cleanText(face.name),
        manaCost: cleanText(face.mana_cost),
        typeLine: cleanText(face.type_line),
        oracleText: cleanMultilineText(face.oracle_text),
        flavorText: cleanMultilineText(face.flavor_text),
        power: cleanText(face.power),
        toughness: cleanText(face.toughness),
        loyalty: cleanText(face.loyalty),
        imageUris: face.image_uris || {},
      }))
    : [];

const normalizeCard = (card) => {
  const faces = getCardFaces(card);
  const primaryFace = faces[0] || {};

  return {
    id: cleanText(card.id),
    oracleId: cleanText(card.oracle_id),
    name: cleanText(card.name),
    manaCost: cleanText(card.mana_cost || primaryFace.manaCost),
    typeLine: cleanText(card.type_line || primaryFace.typeLine),
    oracleText: cleanMultilineText(card.oracle_text || primaryFace.oracleText),
    flavorText: cleanMultilineText(card.flavor_text || primaryFace.flavorText),
    power: cleanText(card.power || primaryFace.power),
    toughness: cleanText(card.toughness || primaryFace.toughness),
    loyalty: cleanText(card.loyalty || primaryFace.loyalty),
    setName: cleanText(card.set_name),
    setCode: cleanText(card.set).toUpperCase(),
    collectorNumber: cleanText(card.collector_number),
    rarity: cleanText(card.rarity),
    artist: cleanText(card.artist),
    legalities: card.legalities && typeof card.legalities === 'object'
      ? card.legalities
      : {},
    prices: card.prices && typeof card.prices === 'object'
      ? card.prices
      : {},
    purchaseUris: card.purchase_uris && typeof card.purchase_uris === 'object'
      ? Object.fromEntries(
          Object.entries(card.purchase_uris)
            .filter(([, url]) => typeof url === 'string' && /^https?:\/\//i.test(url))
            .map(([marketplace, url]) => [marketplace, url])
        )
      : {},
    imageUris: card.image_uris || primaryFace.imageUris || {},
    faces,
    printsSearchUri: cleanText(card.prints_search_uri),
    scryfallUri: cleanText(card.scryfall_uri),
  };
};

const requestJson = async (url) => {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Card search failed with status ${response.status}.`);
  }

  return response.json();
};

const quoteValue = (value) => `"${cleanText(value).replaceAll('"', '\\"')}"`;

const addComparison = (parts, prefix, comparison, value) => {
  if (!value) return;
  const operator = comparison === 'minimum' ? '>=' : comparison === 'maximum' ? '<=' : '=';
  parts.push(`${prefix}${operator}${cleanText(String(value))}`);
};

export const buildSearchQuery = (searchTerm, filters = {}) => {
  const parts = [];
  const name = cleanText(searchTerm);
  if (name) parts.push(name);

  if (filters.text) parts.push(`o:${quoteValue(filters.text)}`);
  if (filters.type) parts.push(`t:${quoteValue(filters.type)}`);
  addComparison(parts, 'mv', filters.manaComparison, filters.manaValue);

  if (filters.colors?.length) {
    const colorCode = filters.colors.join('').toLowerCase();
    const operator = filters.colorMode === 'exact'
      ? '='
      : filters.colorMode === 'at-most'
        ? '<='
        : '>=';
    parts.push(`c${operator}${colorCode}`);
  }

  if (filters.identity?.length) {
    const identityCode = filters.identity.join('').toLowerCase();
    const operator = filters.identityMode === 'exact'
      ? '='
      : filters.identityMode === 'includes'
        ? '>='
        : '<=';
    parts.push(`id${operator}${identityCode}`);
  }

  if (filters.rarity) parts.push(`r:${filters.rarity}`);
  if (filters.set) parts.push(`e:${cleanText(filters.set).toLowerCase()}`);
  if (filters.format) parts.push(`f:${filters.format}`);
  addComparison(parts, 'pow', filters.powerComparison, filters.power);
  addComparison(parts, 'tou', filters.toughnessComparison, filters.toughness);
  if (filters.keywords) parts.push(`keyword:${quoteValue(filters.keywords)}`);
  if (filters.artist) parts.push(`a:${quoteValue(filters.artist)}`);
  if (filters.collectorNumber) parts.push(`cn:${cleanText(filters.collectorNumber)}`);
  addComparison(parts, 'usd', filters.priceComparison, filters.price);
  if (filters.language) parts.push(`lang:${filters.language}`);
  if (filters.game) parts.push(`game:${filters.game}`);
  filters.printTraits?.forEach((trait) => parts.push(`is:${trait}`));

  return parts.join(' ');
};

export const searchCards = async (searchTerm, filters = {}, pageUrl = '') => {
  const query = buildSearchQuery(searchTerm, filters);
  if (!query) return { cards: [], hasMore: false, nextPage: '', totalCards: 0 };

  const url = pageUrl || `${SCRYFALL_API}/cards/search?${new URLSearchParams({
    q: query,
    unique: 'cards',
    order: 'name',
    dir: 'auto',
  })}`;
  const data = await requestJson(url);

  if (!data || !Array.isArray(data.data)) {
    return { cards: [], hasMore: false, nextPage: '', totalCards: 0 };
  }

  return {
    cards: data.data
      .filter((card) => card && typeof card === 'object')
      .map(normalizeCard)
      .filter((card) => card.id && card.name),
    hasMore: Boolean(data.has_more),
    nextPage: cleanText(data.next_page),
    totalCards: Number.isFinite(data.total_cards) ? data.total_cards : data.data.length,
  };
};

export const getCardPrints = async (card) => {
  if (!card?.printsSearchUri) return [card];

  const data = await requestJson(card.printsSearchUri);
  if (!data || !Array.isArray(data.data)) return [card];

  return data.data
    .filter((print) => print && typeof print === 'object')
    .map(normalizeCard)
    .filter((print) => print.id && print.name);
};

export { cleanText, normalizeCard };
