/**
 * main.tsx  –  Application entry point
 *
 * LEARNING NOTE:
 * `createRoot` is the React 18 way to mount the app.
 * `StrictMode` renders components twice in development to catch side effects.
 * It has no effect in production.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
