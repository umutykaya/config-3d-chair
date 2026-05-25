import { useState } from 'react';
import { SwatchGroup } from './SwatchGroup';
import { MaterialSelector } from './MaterialSelector';
import { Summary } from './Summary';
import type { ConfigState, MaterialKey } from '../types';

type Tab = 'frame' | 'seat' | 'rim' | 'material';

const TABS: { key: Tab; label: string }[] = [
  { key: 'frame',    label: 'Çerçeve' },
  { key: 'seat',     label: 'Oturma'  },
  { key: 'rim',      label: 'Jant'    },
  { key: 'material', label: 'Malzeme' },
];

interface Props {
  config: ConfigState;
  onChange: (next: Partial<ConfigState>) => void;
  onReset: () => void;
  onDownload: () => void;
}

export function ConfigPanel({ config, onChange, onReset, onDownload }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('frame');

  return (
    <aside id="panel">
      <span className="panel-grip" aria-hidden="true" />
      <div className="panel-head">
        <h1>Yapılandır</h1>
        <p>Renk Seçenekleri</p>
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`tab-btn${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="tab-body">
        {activeTab === 'frame' && (
          <div className="group">
            <div className="group-label">Çerçeve Rengi <span className="check">✓</span></div>
            <SwatchGroup groupKey="frame" selected={config.frame} onChange={hex => onChange({ frame: hex })} />
            <div className="custom-row">
              <label>Özel Renk</label>
              <input
                type="color"
                defaultValue="#3D93A3"
                onInput={e => onChange({ frame: (e.target as HTMLInputElement).value.toUpperCase() })}
              />
            </div>
          </div>
        )}

        {activeTab === 'seat' && (
          <div className="group">
            <div className="group-label">Oturma &amp; Sırtlık Rengi <span className="check">✓</span></div>
            <SwatchGroup groupKey="seat" selected={config.seat} onChange={hex => onChange({ seat: hex })} />
          </div>
        )}

        {activeTab === 'rim' && (
          <div className="group">
            <div className="group-label">Jant Rengi <span className="check">✓</span></div>
            <SwatchGroup groupKey="rim" selected={config.rim} onChange={hex => onChange({ rim: hex })} />
          </div>
        )}

        {activeTab === 'material' && (
          <div className="group">
            <div className="group-label">Malzeme Tipi</div>
            <MaterialSelector
              selected={config.material}
              onChange={(key: MaterialKey) => onChange({ material: key })}
            />
          </div>
        )}
      </div>

      <Summary config={config} />

      <div className="actions">
        <button className="btn" onClick={onReset}>Sıfırla</button>
        <button
          className="btn btn-primary"
          onClick={onDownload}
          aria-label="Özeti PDF olarak indir"
        >
          <span className="btn-icon" aria-hidden="true">↓</span> PDF İndir
        </button>
      </div>
    </aside>
  );
}
