interface Props {
  autoRotate: boolean;
  onToggleRotate: () => void;
  onReset: () => void;
}

export function TopBar({ autoRotate, onToggleRotate, onReset }: Props) {
  return (
    <div id="topbar">
      <div>
        <div className="brand">TAYAMED</div>
        <div className="subtitle">3D Yapılandırıcı</div>
      </div>
      <div className="icon-btns">
        <button
          className={`icon-btn${autoRotate ? ' active' : ''}`}
          title="Otomatik döndür"
          onClick={onToggleRotate}
        >
          ↻
        </button>
        <button className="icon-btn" title="Sıfırla" onClick={onReset}>
          ⟲
        </button>
      </div>
    </div>
  );
}
