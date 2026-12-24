import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/wix-madefor-text';
import './styles/app.css';
import App from './App';
import { restoreTheme } from './utils/theme';

restoreTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
