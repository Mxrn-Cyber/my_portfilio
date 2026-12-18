import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { applyPerfMode } from './perf';

applyPerfMode();

// The static HTML ships one set of SEO tags (marked data-rh) for crawlers that
// don't run JavaScript. From here on src/seo/Seo.jsx owns those tags, so take
// the static copies out or every page would carry two descriptions and
// canonicals. The <title> stays: Seo.jsx just changes its text.
document.head
  .querySelectorAll('[data-rh="true"]:not(title)')
  .forEach((el) => el.remove());

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ThemeProvider>
  </React.StrictMode>
);

