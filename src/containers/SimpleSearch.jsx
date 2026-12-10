import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { searchCards } from '../api/cardData';
import AdvancedFilters from '../components/AdvancedFilters';
import CardDetailDialog from '../components/CardDetailDialog';
import CardList from './CardList';
import './SimpleSearch.css';

const DEFAULT_FILTERS = {
  text: '',
  type: '',
  manaComparison: 'exact',
  manaValue: '',
  colors: [],
  colorMode: 'includes',
  identity: [],
  identityMode: 'includes',
  rarity: '',
  set: '',
  format: '',
  powerComparison: 'exact',
  power: '',
  toughnessComparison: 'exact',
  toughness: '',
  keywords: '',
  artist: '',
  collectorNumber: '',
  priceComparison: 'exact',
  price: '',
  language: '',
  game: '',
  printTraits: [],
};

const FILTER_PARAMS = {
  text: 'text',
  type: 'type',
  manaComparison: 'manaMode',
  manaValue: 'mana',
  colors: 'colors',
  colorMode: 'colorMode',
  identity: 'identity',
  identityMode: 'identityMode',
  rarity: 'rarity',
  set: 'set',
  format: 'format',
  powerComparison: 'powerMode',
  power: 'power',
  toughnessComparison: 'toughnessMode',
  toughness: 'toughness',
  keywords: 'keywords',
  artist: 'artist',
  collectorNumber: 'collector',
  priceComparison: 'priceMode',
  price: 'price',
  language: 'language',
  game: 'game',
  printTraits: 'prints',
};

const FILTER_DEPENDENCIES = {
  manaComparison: 'manaValue',
  powerComparison: 'power',
  toughnessComparison: 'toughness',
  priceComparison: 'price',
  colorMode: 'colors',
  identityMode: 'identity',
};

const getInitialSearchState = () => {
  const params = new URLSearchParams(window.location.search);
  const filters = { ...DEFAULT_FILTERS };

  Object.entries(FILTER_PARAMS).forEach(([field, param]) => {
    const value = params.get(param);
    if (!value) return;

    if (Array.isArray(filters[field])) {
      filters[field] = value.split(',').filter(Boolean);
    } else {
      filters[field] = value;
    }
  });

  return {
    query: params.get('q') || '',
    filters,
  };
};

const getActiveFilterEntries = (filters) =>
  Object.entries(filters).flatMap(([field, value]) => {
    if (Array.isArray(value)) {
      return value.map((item) => [field, item]);
    }
    if (field.endsWith('Comparison') || field.endsWith('Mode')) {
      return [];
    }
    return value ? [[field, value]] : [];
  });

const getFilterLabel = (field, value) => {
  const labels = {
    text: `Text: ${value}`,
    type: `Type: ${value}`,
    manaValue: `Mana: ${value}`,
    colors: `Color: ${value.toUpperCase()}`,
    identity: `Identity: ${value.toUpperCase()}`,
    rarity: `Rarity: ${value}`,
    set: `Set: ${value.toUpperCase()}`,
    format: `Format: ${value}`,
    power: `Power: ${value}`,
    toughness: `Toughness: ${value}`,
    keywords: `Keyword: ${value}`,
    artist: `Artist: ${value}`,
    collectorNumber: `Collector: ${value}`,
    price: `USD: ${value}`,
    language: `Language: ${value}`,
    game: `Game: ${value}`,
    printTraits: `Print: ${value}`,
  };
  return labels[field] || `${field}: ${value}`;
};

const SimpleSearch = () => {
  const initialState = useRef(getInitialSearchState()).current;
  const [searchTerm, setSearchTerm] = useState(initialState.query);
  const [submittedTerm, setSubmittedTerm] = useState(initialState.query);
  const [filters, setFilters] = useState(initialState.filters);
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [sortOrder, setSortOrder] = useState('name');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [nextPage, setNextPage] = useState('');
  const [totalCards, setTotalCards] = useState(0);

  const activeFilters = getActiveFilterEntries(filters);
  const activeFilterCount = activeFilters.length;
  const canSearch = Boolean(searchTerm.trim() || activeFilterCount);

  const sortedCards = useMemo(() => {
    const nextCards = [...cards];
    if (sortOrder === 'rarity') {
      const rarityRank = { mythic: 4, rare: 3, uncommon: 2, common: 1 };
      return nextCards.sort(
        (first, second) =>
          (rarityRank[second.rarity] || 0) - (rarityRank[first.rarity] || 0) ||
          first.name.localeCompare(second.name)
      );
    }
    if (sortOrder === 'set') {
      return nextCards.sort(
        (first, second) =>
          first.setName.localeCompare(second.setName) ||
          first.name.localeCompare(second.name)
      );
    }
    return nextCards.sort((first, second) => first.name.localeCompare(second.name));
  }, [cards, sortOrder]);

  const updateUrl = useCallback((query, filterValues) => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());

    Object.entries(FILTER_PARAMS).forEach(([field, param]) => {
      const dependency = FILTER_DEPENDENCIES[field];
      if (dependency) {
        const dependencyValue = filterValues[dependency];
        const dependencyIsEmpty = Array.isArray(dependencyValue)
          ? dependencyValue.length === 0
          : !dependencyValue;
        if (dependencyIsEmpty) return;
      }

      const value = filterValues[field];
      if (Array.isArray(value) && value.length) {
        params.set(param, value.join(','));
      } else if (!Array.isArray(value) && value) {
        params.set(param, value);
      }
    });

    const nextUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState({}, '', nextUrl);
  }, []);

  const runSearch = useCallback(async (query, filterValues) => {
    const normalizedQuery = query.trim();
    const hasFilters = getActiveFilterEntries(filterValues).length > 0;
    if (!normalizedQuery && !hasFilters) return;

    setIsLoading(true);
    setError('');
    setHasSearched(true);
    setSubmittedTerm(normalizedQuery || 'Advanced search');
    setCards([]);
    setNextPage('');
    setTotalCards(0);
    updateUrl(normalizedQuery, filterValues);

    try {
      const result = await searchCards(normalizedQuery, filterValues);
      setCards(result.cards);
      setNextPage(result.nextPage);
      setTotalCards(result.totalCards);
      if (!result.cards.length) {
        setError('No cards matched those filters. Try broadening your search.');
      }
    } catch (searchError) {
      setCards([]);
      setError(searchError.message || 'The card catalog could not be reached.');
    } finally {
      setIsLoading(false);
    }
  }, [updateUrl]);

  const search = (event) => {
    event.preventDefault();
    runSearch(searchTerm, filters);
  };

  const loadMore = async () => {
    if (!nextPage || isLoadingMore) return;

    setIsLoadingMore(true);
    try {
      const result = await searchCards('', filters, nextPage);
      setCards((currentCards) => {
        const knownIds = new Set(currentCards.map((card) => card.id));
        return [...currentCards, ...result.cards.filter((card) => !knownIds.has(card.id))];
      });
      setNextPage(result.nextPage);
      setTotalCards(result.totalCards);
    } catch (searchError) {
      setError(searchError.message || 'More cards could not be loaded.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    updateUrl(searchTerm, DEFAULT_FILTERS);
    if (hasSearched && (searchTerm.trim() || getActiveFilterEntries(DEFAULT_FILTERS).length)) {
      runSearch(searchTerm, DEFAULT_FILTERS);
    }
  };

  const removeFilter = (field, value) => {
    const nextFilters = { ...filters };
    if (Array.isArray(nextFilters[field])) {
      nextFilters[field] = nextFilters[field].filter((item) => item !== value);
    } else {
      nextFilters[field] = '';
    }
    setFilters(nextFilters);
    updateUrl(searchTerm, nextFilters);
    if (hasSearched && (searchTerm.trim() || getActiveFilterEntries(nextFilters).length)) {
      runSearch(searchTerm, nextFilters);
    }
  };

  useEffect(() => {
    if (!initialState.query && !getActiveFilterEntries(initialState.filters).length) return;
    runSearch(initialState.query, initialState.filters);
  }, [initialState, runSearch]);

  return (
    <main className="catalog-page">
      <section className="catalog-hero" aria-labelledby="catalog-title">
        <div className="catalog-intro">
          <p className="catalog-kicker">The complete card library, made easier to explore</p>
          <h1 id="catalog-title">Find the card.<br /><em>See the details.</em></h1>
          <p>
            Search the Magic: The Gathering catalog by card name, then inspect
            printings, artwork, rules text, and card metadata in one place.
          </p>
        </div>

        <form className="catalog-search" onSubmit={search} role="search">
          <label htmlFor="card-search">Search by card name</label>
          <div className="search-control">
            <input
              id="card-search"
              type="search"
              value={searchTerm}
              placeholder="Try “Black Lotus”"
              autoComplete="off"
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <button type="submit" disabled={isLoading || !canSearch}>
              {isLoading ? 'Searching…' : 'Search'}
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="search-suggestions" aria-label="Suggested searches">
            <span>Popular:</span>
            {['Sol Ring', 'Lightning Bolt', 'Counterspell'].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setSearchTerm(suggestion);
                  runSearch(suggestion, filters);
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </form>

        <AdvancedFilters
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
          activeCount={activeFilterCount}
        />
      </section>

      {activeFilters.length > 0 && (
        <div className="active-filter-bar" aria-label="Active filters">
          <span>Active filters</span>
          {activeFilters.map(([field, value]) => (
            <button
              type="button"
              key={`${field}-${Array.isArray(value) ? value.join('-') : value}`}
              onClick={() => removeFilter(field, value)}
            >
              {getFilterLabel(field, value)} <span aria-hidden="true">×</span>
            </button>
          ))}
          <button type="button" onClick={resetFilters}>Clear all</button>
        </div>
      )}

      <section className="catalog-results" aria-labelledby="results-title">
        <div className="results-heading">
          <div>
            <p className="catalog-kicker">Card catalog</p>
            <h2 id="results-title">
              {hasSearched ? `Results for “${submittedTerm}”` : 'Search the collection'}
            </h2>
          </div>
          {cards.length > 0 && (
            <div className="results-tools">
              <span>
                {cards.length}{totalCards > cards.length ? ` of ${totalCards}` : ''} cards
              </span>
              <label>
                <span className="sr-only">Sort results</span>
                <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                  <option value="name">Sort by name</option>
                  <option value="rarity">Sort by rarity</option>
                  <option value="set">Sort by set</option>
                </select>
              </label>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="catalog-state" role="status">
            <span className="loading-mark" aria-hidden="true" />
            <h3>Searching the card catalog…</h3>
            <p>Gathering matching cards and their print details.</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="catalog-state catalog-error" role="alert">
            <span aria-hidden="true">⌁</span>
            <h3>No results found</h3>
            <p>{error}</p>
          </div>
        )}

        {!isLoading && !error && !hasSearched && (
          <div className="catalog-state catalog-empty">
            <div className="empty-card-stack" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <h3>A better way to browse Magic cards.</h3>
            <p>Start with a name above to explore available prints and artwork.</p>
          </div>
        )}

        {!isLoading && !error && cards.length > 0 && (
          <>
            <CardList cards={sortedCards} onSelect={setSelectedCard} />
            {nextPage && (
              <div className="load-more-row">
                <button type="button" onClick={loadMore} disabled={isLoadingMore}>
                  {isLoadingMore ? 'Loading more…' : 'Load more cards'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {selectedCard && (
        <CardDetailDialog card={selectedCard} onClose={() => setSelectedCard(null)} />
      )}
    </main>
  );
};

export default SimpleSearch;
