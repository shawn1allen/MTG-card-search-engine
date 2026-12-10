import React from 'react';
import ReactDOM from 'react-dom/client';
import NavBar from './components/NavBar';
import SimpleSearch from './containers/SimpleSearch';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <NavBar />
    <SimpleSearch />
  </React.StrictMode>
);
