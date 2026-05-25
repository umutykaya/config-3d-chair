import { CONFIG } from '../config';

interface Props {
  groupKey: 'frame' | 'seat' | 'rim';
  selected: string;
  onChange: (hex: string) => void;
}

export function SwatchGroup({ groupKey, selected, onChange }: Props) {
  return (
    <div className="swatches">
      {CONFIG.groups[groupKey].map(hex => (
        <button
          key={hex}
          className={`swatch${selected === hex ? ' active' : ''}`}
          style={{ background: hex }}
          title={CONFIG.names[hex] ?? hex}
          onClick={() => onChange(hex)}
        />
      ))}
    </div>
  );
}
