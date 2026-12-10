import './AdvancedFilters.css';

const COLOR_OPTIONS = [
  ['w', 'White'],
  ['u', 'Blue'],
  ['b', 'Black'],
  ['r', 'Red'],
  ['g', 'Green'],
  ['c', 'Colorless'],
];

const PRINT_TRAITS = [
  ['foil', 'Foil'],
  ['full', 'Full art'],
  ['borderless', 'Borderless'],
  ['extendedart', 'Extended art'],
  ['showcase', 'Showcase'],
  ['promo', 'Promo'],
];

const AdvancedFilters = ({ filters, onChange, onReset, activeCount }) => {
  const update = (field, value) => onChange({ ...filters, [field]: value });

  const toggleArrayValue = (field, value) => {
    const currentValues = filters[field] || [];
    update(
      field,
      currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value]
    );
  };

  return (
    <details className="advanced-filters">
      <summary>
        <span>
          <strong>Advanced filters</strong>
          <small>Refine by rules, colors, printing, and format</small>
        </span>
        <span className="filter-count">
          {activeCount ? `${activeCount} active` : 'Optional'}
        </span>
      </summary>

      <div className="filter-panel">
        <fieldset className="filter-section">
          <legend>Card identity</legend>
          <div className="filter-grid">
            <label>
              Rules text
              <input
                type="text"
                value={filters.text}
                placeholder="Flying, draw a card…"
                onChange={(event) => update('text', event.target.value)}
              />
            </label>
            <label>
              Card type
              <input
                type="text"
                value={filters.type}
                placeholder="Creature, artifact…"
                onChange={(event) => update('type', event.target.value)}
              />
            </label>
            <label>
              Keywords
              <input
                type="text"
                value={filters.keywords}
                placeholder="Trample, lifelink…"
                onChange={(event) => update('keywords', event.target.value)}
              />
            </label>
            <label>
              Artist
              <input
                type="text"
                value={filters.artist}
                placeholder="Artist name"
                onChange={(event) => update('artist', event.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="filter-section">
          <legend>Mana &amp; stats</legend>
          <div className="filter-grid filter-grid-three">
            <label>
              Mana value
              <span className="split-field">
                <select
                  value={filters.manaComparison}
                  onChange={(event) => update('manaComparison', event.target.value)}
                >
                  <option value="exact">Exactly</option>
                  <option value="minimum">At least</option>
                  <option value="maximum">At most</option>
                </select>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={filters.manaValue}
                  onChange={(event) => update('manaValue', event.target.value)}
                />
              </span>
            </label>
            <label>
              Power
              <span className="split-field">
                <select
                  value={filters.powerComparison}
                  onChange={(event) => update('powerComparison', event.target.value)}
                >
                  <option value="exact">Exactly</option>
                  <option value="minimum">At least</option>
                  <option value="maximum">At most</option>
                </select>
                <input
                  type="number"
                  min="0"
                  value={filters.power}
                  onChange={(event) => update('power', event.target.value)}
                />
              </span>
            </label>
            <label>
              Toughness
              <span className="split-field">
                <select
                  value={filters.toughnessComparison}
                  onChange={(event) => update('toughnessComparison', event.target.value)}
                >
                  <option value="exact">Exactly</option>
                  <option value="minimum">At least</option>
                  <option value="maximum">At most</option>
                </select>
                <input
                  type="number"
                  min="0"
                  value={filters.toughness}
                  onChange={(event) => update('toughness', event.target.value)}
                />
              </span>
            </label>
          </div>

          <div className="color-filter-grid">
            <div>
              <span className="filter-label">Card colors</span>
              <div className="color-options">
                {COLOR_OPTIONS.map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="checkbox"
                      checked={filters.colors.includes(value)}
                      onChange={() => toggleArrayValue('colors', value)}
                    />
                    <span className={`mana-dot mana-${value}`} aria-hidden="true" />
                    {label}
                  </label>
                ))}
              </div>
              <label className="inline-select">
                Match
                <select
                  value={filters.colorMode}
                  onChange={(event) => update('colorMode', event.target.value)}
                >
                  <option value="includes">Includes selected</option>
                  <option value="exact">Exact colors</option>
                  <option value="at-most">At most selected</option>
                </select>
              </label>
            </div>

            <div>
              <span className="filter-label">Commander color identity</span>
              <div className="color-options">
                {COLOR_OPTIONS.filter(([value]) => value !== 'c').map(([value, label]) => (
                  <label key={value}>
                    <input
                      type="checkbox"
                      checked={filters.identity.includes(value)}
                      onChange={() => toggleArrayValue('identity', value)}
                    />
                    <span className={`mana-dot mana-${value}`} aria-hidden="true" />
                    {label}
                  </label>
                ))}
              </div>
              <label className="inline-select">
                Match
                <select
                  value={filters.identityMode}
                  onChange={(event) => update('identityMode', event.target.value)}
                >
                  <option value="includes">Includes selected</option>
                  <option value="exact">Exact identity</option>
                  <option value="at-most">At most selected</option>
                </select>
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className="filter-section">
          <legend>Format &amp; printing</legend>
          <div className="filter-grid filter-grid-three">
            <label>
              Rarity
              <select
                value={filters.rarity}
                onChange={(event) => update('rarity', event.target.value)}
              >
                <option value="">Any rarity</option>
                <option value="common">Common</option>
                <option value="uncommon">Uncommon</option>
                <option value="rare">Rare</option>
                <option value="mythic">Mythic rare</option>
              </select>
            </label>
            <label>
              Format legality
              <select
                value={filters.format}
                onChange={(event) => update('format', event.target.value)}
              >
                <option value="">Any format</option>
                <option value="standard">Standard</option>
                <option value="pioneer">Pioneer</option>
                <option value="modern">Modern</option>
                <option value="legacy">Legacy</option>
                <option value="vintage">Vintage</option>
                <option value="commander">Commander</option>
                <option value="pauper">Pauper</option>
                <option value="brawl">Brawl</option>
              </select>
            </label>
            <label>
              Set code
              <input
                type="text"
                value={filters.set}
                placeholder="TDM, UNO…"
                onChange={(event) => update('set', event.target.value)}
              />
            </label>
            <label>
              Language
              <select
                value={filters.language}
                onChange={(event) => update('language', event.target.value)}
              >
                <option value="">Any language</option>
                <option value="en">English</option>
                <option value="de">German</option>
                <option value="fr">French</option>
                <option value="es">Spanish</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="ru">Russian</option>
                <option value="zhs">Simplified Chinese</option>
              </select>
            </label>
            <label>
              Game
              <select
                value={filters.game}
                onChange={(event) => update('game', event.target.value)}
              >
                <option value="">Any game</option>
                <option value="paper">Paper</option>
                <option value="mtgo">Magic Online</option>
                <option value="arena">Arena</option>
              </select>
            </label>
            <label>
              Collector number
              <input
                type="text"
                value={filters.collectorNumber}
                placeholder="123"
                onChange={(event) => update('collectorNumber', event.target.value)}
              />
            </label>
          </div>

          <div className="trait-options">
            <span className="filter-label">Printing traits</span>
            {PRINT_TRAITS.map(([value, label]) => (
              <label key={value}>
                <input
                  type="checkbox"
                  checked={filters.printTraits.includes(value)}
                  onChange={() => toggleArrayValue('printTraits', value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="filter-section">
          <legend>Price</legend>
          <label>
            USD price
            <span className="split-field">
              <select
                value={filters.priceComparison}
                onChange={(event) => update('priceComparison', event.target.value)}
              >
                <option value="exact">Exactly</option>
                <option value="minimum">At least</option>
                <option value="maximum">At most</option>
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.price}
                onChange={(event) => update('price', event.target.value)}
              />
            </span>
          </label>
        </fieldset>

        <div className="filter-actions">
          <button type="button" onClick={onReset}>Reset filters</button>
          <span>{activeCount ? `${activeCount} filter${activeCount === 1 ? '' : 's'} active` : 'No filters active'}</span>
        </div>
      </div>
    </details>
  );
};

export default AdvancedFilters;
