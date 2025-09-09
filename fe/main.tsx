import { createRoot } from 'react-dom/client';
import App from '@/App';
import React from 'react';

import '@/index.css';
import '@deck.gl/widgets/stylesheet.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

const root = createRoot(document.getElementById('root') as HTMLElement);

root.render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </React.StrictMode>
);
