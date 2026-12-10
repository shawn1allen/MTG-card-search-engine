import { useEffect, useRef, useState } from 'react';
import { getCardPrints } from '../api/cardData';
import { getPrimaryImage } from './CardContainer';
import './CardDetailDialog.css';

const formatPrice = (price) => {
  if (!price) return 'Not listed';
  return `$${Number(price).toFixed(2)}`;
};

const CardDetailDialog = ({ card, onClose }) => {
  const dialogRef = useRef(null);
  const [prints, setPrints] = useState([card]);
  const [selectedPrintId, setSelectedPrintId] = useState(card.id);
  const [isLoading, setIsLoading] = useState(true);
  const selectedPrint =
    prints.find((print) => print.id === selectedPrintId) || card;

  useEffect(() => {
    let active = true;

    const loadPrints = async () => {
      setIsLoading(true);
      try {
        const nextPrints = await getCardPrints(card);
        if (active) setPrints(nextPrints);
      } catch {
        if (active) setPrints([card]);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadPrints();
    return () => {
      active = false;
    };
  }, [card]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;

      const focusableElements = [...dialog.querySelectorAll(
        'button:not([disabled]), a[href], select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )];
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('dialog-open');
    dialog?.querySelector('.dialog-close')?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('dialog-open');
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const image = getPrimaryImage(selectedPrint);
  const imageOptions = [
    ['Small', selectedPrint.imageUris.small],
    ['Normal', selectedPrint.imageUris.normal],
    ['Large', selectedPrint.imageUris.large],
    ['Art crop', selectedPrint.imageUris.art_crop],
    ['Border crop', selectedPrint.imageUris.border_crop],
  ].filter(([, url]) => Boolean(url));
  const purchaseOptions = [
    ['TCGplayer', selectedPrint.purchaseUris.tcgplayer],
    ['Cardmarket', selectedPrint.purchaseUris.cardmarket],
    ['Cardhoarder', selectedPrint.purchaseUris.cardhoarder],
  ].filter(([, url]) => Boolean(url));

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        ref={dialogRef}
        className="card-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-dialog-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close card details">
          ×
        </button>

        <div className="dialog-art-column">
          {image ? (
            <img
              className="dialog-card-image"
              src={selectedPrint.imageUris.large || image}
              alt={selectedPrint.name}
            />
          ) : (
            <div className="dialog-card-fallback">{selectedPrint.name}</div>
          )}

          {imageOptions.length > 0 && (
            <div className="image-options" aria-label="Available image sizes">
              {imageOptions.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                  {label} ↗
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="dialog-details">
          <p className="dialog-kicker">{selectedPrint.setName || 'Magic card'}</p>
          <div className="dialog-title-row">
            <h2 id="card-dialog-title">{selectedPrint.name}</h2>
            {selectedPrint.manaCost && <span>{selectedPrint.manaCost}</span>}
          </div>
          <p className="dialog-type">{selectedPrint.typeLine || 'Type unavailable'}</p>

          {selectedPrint.oracleText && (
            <p className="dialog-oracle-text">{selectedPrint.oracleText}</p>
          )}
          {selectedPrint.flavorText && (
            <p className="dialog-flavor-text">“{selectedPrint.flavorText}”</p>
          )}

          <div className="dialog-stat-row">
            {(selectedPrint.power || selectedPrint.toughness) && (
              <span><strong>{selectedPrint.power}/{selectedPrint.toughness}</strong> Power / toughness</span>
            )}
            {selectedPrint.loyalty && (
              <span><strong>{selectedPrint.loyalty}</strong> Loyalty</span>
            )}
          </div>

          <dl className="dialog-facts">
            <div>
              <dt>Set</dt>
              <dd>{selectedPrint.setName || 'Unknown'} ({selectedPrint.setCode || '—'})</dd>
            </div>
            <div>
              <dt>Collector no.</dt>
              <dd>{selectedPrint.collectorNumber || '—'}</dd>
            </div>
            <div>
              <dt>Rarity</dt>
              <dd>{selectedPrint.rarity || 'Unknown'}</dd>
            </div>
            <div>
              <dt>Artist</dt>
              <dd>{selectedPrint.artist || 'Unknown'}</dd>
            </div>
            <div>
              <dt>USD</dt>
              <dd>{formatPrice(selectedPrint.prices.usd)}</dd>
            </div>
          </dl>

          <div className="print-selector">
            <div>
              <h3>Available prints</h3>
              <span>{isLoading ? 'Loading prints…' : `${prints.length} found`}</span>
            </div>
            <select
              value={selectedPrintId}
              onChange={(event) => setSelectedPrintId(event.target.value)}
              disabled={isLoading || prints.length < 2}
              aria-label="Choose a card print"
            >
              {prints.map((print) => (
                <option key={print.id} value={print.id}>
                  {print.setName || print.setCode || 'Unknown set'} · #{print.collectorNumber || '—'}
                </option>
              ))}
            </select>
          </div>

          {purchaseOptions.length > 0 && (
            <div className="purchase-options">
              <div>
                <h3>Purchase this printing</h3>
                <span>Prices and availability may change</span>
              </div>
              <div>
                {purchaseOptions.map(([marketplace, url]) => (
                  <a key={marketplace} href={url} target="_blank" rel="noopener noreferrer">
                    {marketplace} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {selectedPrint.scryfallUri && (
            <a
              className="scryfall-link"
              href={selectedPrint.scryfallUri}
              target="_blank"
              rel="noopener noreferrer"
            >
              View full card data on Scryfall <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
};

export default CardDetailDialog;
