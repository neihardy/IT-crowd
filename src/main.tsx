import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/dm-sans';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import './styles.css';
import App from './App';
import AdminPanel from './admin/AdminPanel';
import { loadGameConfig } from './game/llm';

const path = window.location.pathname.replace(/\/+$/, '');
const isAdmin = path === '/admin' || path.startsWith('/admin/');

async function boot() {
  if (!isAdmin) await loadGameConfig();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>{isAdmin ? <AdminPanel /> : <App />}</StrictMode>,
  );
}

void boot();
