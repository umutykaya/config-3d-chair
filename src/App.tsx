import { useRef, useState } from 'react';
import { Stage } from './components/Stage';
import { ConfigPanel } from './components/ConfigPanel';
import { CONFIG } from './config';
import type { ConfigState } from './types';

export default function App() {
  const [config, setConfig] = useState<ConfigState>({ ...CONFIG.defaults });
  const captureRef = useRef<(() => string | null) | null>(null);

  const handleChange = (next: Partial<ConfigState>) =>
    setConfig(prev => ({ ...prev, ...next }));

  const handleReset = () => setConfig({ ...CONFIG.defaults });

  const handleDownload = async () => {
    const screenshotDataUrl = captureRef.current?.() ?? null;
    const { generateConfigPdf } = await import('./utils/generatePdf');
    generateConfigPdf({ config, screenshotDataUrl });
  };

  return (
    <div id="app">
      <Stage
        config={config}
        onReset={handleReset}
        onCaptureReady={fn => { captureRef.current = fn; }}
      />
      <ConfigPanel
        config={config}
        onChange={handleChange}
        onReset={handleReset}
        onDownload={handleDownload}
      />
    </div>
  );
}
