interface Props {
  progress: number;
  error: string | null;
}

export function LoadingScreen({ progress, error }: Props) {
  return (
    <div id="loading">
      <div className="loading-title">TAYAMED</div>
      <div className="loading-tagline">
        {error ?? '3D Yapılandırıcı Yükleniyor...'}
      </div>
      {!error && (
        <>
          <div className="bar-wrap">
            <div id="bar" style={{ width: `${progress}%` }} />
          </div>
          <div id="pct">{progress}%</div>
        </>
      )}
    </div>
  );
}
