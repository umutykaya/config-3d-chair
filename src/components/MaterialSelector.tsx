import { CONFIG } from '../config';
import type { MaterialKey } from '../types';

interface Props {
  selected: MaterialKey;
  onChange: (key: MaterialKey) => void;
}

export function MaterialSelector({ selected, onChange }: Props) {
  return (
    <div className="materials">
      {(Object.entries(CONFIG.materials) as [MaterialKey, { label: string }][]).map(([key, m]) => (
        <button
          key={key}
          className={`mat-btn${selected === key ? ' active' : ''}`}
          onClick={() => onChange(key)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
