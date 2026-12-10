import './NavBar.css';

const NavBar = () => (
  <header className="catalog-header">
    <a className="catalog-brand" href="/" aria-label="Magic Card Catalog home">
      <span aria-hidden="true">M</span>
      <span>
        <strong>Magic Card Catalog</strong>
        <small>Search · Browse · Discover</small>
      </span>
    </a>
    <a
      className="catalog-source-link"
      href="https://scryfall.com"
      target="_blank"
      rel="noopener noreferrer"
    >
      Powered by Scryfall <span aria-hidden="true">↗</span>
    </a>
  </header>
);

export default NavBar;
