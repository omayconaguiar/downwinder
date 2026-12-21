import { CUMBUCO } from '@downwinder/kit';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import SpotChart from './SpotChart.tsx';

/** What you see when you open this remote's own address: the chart, without the host. */
function Standalone() {
  const [selectedId, setSelectedId] = useState(CUMBUCO.id);
  return <SpotChart selectedId={selectedId} onSelect={(spot) => setSelectedId(spot.id)} />;
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Standalone />
    </StrictMode>,
  );
}
