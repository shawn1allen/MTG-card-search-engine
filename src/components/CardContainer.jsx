import './CardContainer.css';

const getPrimaryImage = (card) =>
  card.imageUris.normal ||
  card.imageUris.large ||
  card.imageUris.small ||
  card.faces[0]?.imageUris.normal ||
  card.faces[0]?.imageUris.large ||
  '';

const CardContainer = ({ card, onSelect }) => {
  const image = getPrimaryImage(card);

  return (
    <article className="card-result">
      <button
        className="card-result-button"
        type="button"
        onClick={() => onSelect(card)}
        aria-label={`View details for ${card.name}`}
      >
        <div className="card-art">
          <span className="card-art-fallback">{card.name}</span>
          {image && (
            <img
              src={image}
              alt={card.name}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.closest('.card-art')?.classList.add('image-error');
              }}
            />
          )}
          <span className="card-view-icon" aria-hidden="true">↗</span>
        </div>

        <div className="card-result-copy">
          <div className="card-result-heading">
            <h2>{card.name}</h2>
            {card.manaCost && <span>{card.manaCost}</span>}
          </div>
          <p>{card.typeLine || 'Card details unavailable'}</p>
          <div className="card-result-meta">
            <span>{card.setName || 'Unknown set'}</span>
            <span>{card.rarity || 'Unrated'}</span>
          </div>
        </div>
      </button>
    </article>
  );
};

export { getPrimaryImage };
export default CardContainer;
