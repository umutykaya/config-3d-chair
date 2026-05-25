import { CONFIG } from '../config';
import type { ConfigState } from '../types';

const LABELS: Record<'frame' | 'seat' | 'rim', string> = {
  frame: 'Çerçeve',
  seat:  'Oturma',
  rim:   'Jant',
};

interface Props {
  config: ConfigState;
}

export function Summary({ config }: Props) {
  const colorName = (h: string) => CONFIG.names[h] ?? h;

  return (
    <div className="summary">
      {(['frame', 'seat', 'rim'] as const).map(key => (
        <div key={key} className="sum-row">
          <span className="label">{LABELS[key]}</span>
          <span className="val">
            <span className="sum-dot" style={{ background: config[key] }} />
            {colorName(config[key])}
          </span>
        </div>
      ))}
      <div className="sum-row">
        <span className="label">Malzeme</span>
        <span className="val">{CONFIG.materials[config.material].label}</span>
      </div>
    </div>
  );
}
