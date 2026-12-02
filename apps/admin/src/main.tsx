import '@/env';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@workspace/ui/globals.css';
import { App } from './App.tsx';
import { ThemeProvider } from '@/components/theme-provider.tsx';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
