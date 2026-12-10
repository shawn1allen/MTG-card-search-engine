import CardContainer from '../components/CardContainer';
import './CardList.css';

const CardList = ({ cards, onSelect }) => (
  <div className="card-grid" aria-live="polite">
    {cards.map((card) => (
      <CardContainer key={card.id} card={card} onSelect={onSelect} />
    ))}
  </div>
);

export default CardList;
