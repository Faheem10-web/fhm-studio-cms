import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import AdminApp from './admin/AdminApp';
import { startSmoothScroll } from './lib/smoothScroll';
import { loadContent } from './cms/store';

const render = () => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AdminApp />
    </StrictMode>,
  );
};

// Load saved CMS content before rendering when possible; retain the original
// dashboard's fast fallback behavior if the API is temporarily unavailable.
Promise.race([
  loadContent(),
  new Promise((resolve) => window.setTimeout(resolve, 2500)),
]).finally(render);

startSmoothScroll();
