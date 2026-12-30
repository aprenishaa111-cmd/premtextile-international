import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/tokens.css';
import './styles/base.css';
import './styles/motion.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/sections.css';
import './styles/contact.css';
import './styles/footer.css';
import './styles/editorial-pages.css';
import './styles/editorial-polish.css';
import './styles/typography-refinement.css';
import './styles/actions.css';

import App from './App.jsx';
import './styles/type-system.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);


