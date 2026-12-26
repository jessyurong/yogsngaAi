import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Fallback theme guard (primary guard lives in public/index.html).
// Ensures data-theme exists even if the inline head script is skipped.
(function () {
  try {
    if (!document.documentElement.hasAttribute('data-theme')) {
      const stored = localStorage.getItem('yogsnga-appearance');
      const known = ['coffee', 'campus', 'midnight'];
      const theme = known.includes(stored)
        ? stored
        : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'midnight'
        : 'coffee';
      document.documentElement.setAttribute('data-theme', theme);
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'coffee');
  }
})();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();