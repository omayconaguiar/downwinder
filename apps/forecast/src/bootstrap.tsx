import { CUMBUCO } from '@downwinder/kit';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import WindForecast from './WindForecast.tsx';

// What you see when you open this remote's own address: one beach, without the host.
const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <WindForecast spot={CUMBUCO} />
    </StrictMode>,
  );
}
