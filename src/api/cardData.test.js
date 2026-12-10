import { buildSearchQuery, normalizeCard } from './cardData';

describe('normalizeCard', () => {
  test('sanitizes text and preserves structured card data', () => {
    const card = normalizeCard({
      id: 'card-1',
      name: '  Test <b>Card</b>  ',
      mana_cost: '{2}{U}',
      type_line: 'Creature — Wizard',
      oracle_text: 'Draw a card.\n<span>Then discard.</span>',
      set_name: 'Test Set',
      set: 'tst',
      collector_number: '12',
      rarity: 'rare',
      artist: 'Test Artist',
      image_uris: {
        small: 'https://example.com/small.jpg',
        normal: 'https://example.com/normal.jpg',
      },
      purchase_uris: {
        tcgplayer: 'https://example.com/tcgplayer',
        cardmarket: 'https://example.com/cardmarket',
        invalid: 'javascript:alert(1)',
      },
      prices: {
        usd: '1.25',
      },
    });

    expect(card.name).toBe('Test Card');
    expect(card.oracleText).toBe('Draw a card.\nThen discard.');
    expect(card.setCode).toBe('TST');
    expect(card.imageUris.normal).toBe('https://example.com/normal.jpg');
    expect(card.prices.usd).toBe('1.25');
    expect(card.purchaseUris.tcgplayer).toBe('https://example.com/tcgplayer');
    expect(card.purchaseUris.cardmarket).toBe('https://example.com/cardmarket');
    expect(card.purchaseUris.invalid).toBeUndefined();
  });

  test('normalizes double-faced card details', () => {
    const card = normalizeCard({
      id: 'card-2',
      name: 'Double Face',
      card_faces: [
        {
          name: 'Front Face',
          mana_cost: '{1}{R}',
          type_line: 'Creature — Beast',
          oracle_text: 'Haste',
          image_uris: {
            normal: 'https://example.com/front.jpg',
          },
        },
        {
          name: 'Back Face',
          type_line: 'Creature — Beast',
          oracle_text: 'Trample',
          image_uris: {
            normal: 'https://example.com/back.jpg',
          },
        },
      ],
    });

    expect(card.faces).toHaveLength(2);
    expect(card.name).toBe('Double Face');
    expect(card.manaCost).toBe('{1}{R}');
    expect(card.faces[1].oracleText).toBe('Trample');
  });

  test('builds a structured advanced search query', () => {
    const query = buildSearchQuery('dragon', {
      text: 'flying',
      type: 'creature',
      manaComparison: 'maximum',
      manaValue: '4',
      colors: ['w', 'u'],
      colorMode: 'exact',
      rarity: 'rare',
      set: 'TDM',
      format: 'modern',
      powerComparison: 'minimum',
      power: '3',
      artist: 'Jane Doe',
      priceComparison: 'maximum',
      price: '10',
      language: 'en',
      printTraits: ['borderless', 'foil'],
    });

    expect(query).toContain('dragon');
    expect(query).toContain('o:"flying"');
    expect(query).toContain('t:"creature"');
    expect(query).toContain('mv<=4');
    expect(query).toContain('c=wu');
    expect(query).toContain('r:rare');
    expect(query).toContain('e:tdm');
    expect(query).toContain('f:modern');
    expect(query).toContain('pow>=3');
    expect(query).toContain('a:"Jane Doe"');
    expect(query).toContain('usd<=10');
    expect(query).toContain('lang:en');
    expect(query).toContain('is:borderless');
    expect(query).toContain('is:foil');
  });
});
