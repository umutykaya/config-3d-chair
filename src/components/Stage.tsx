import { useEffect, useRef } from 'react';
import { LoadingScreen } from './LoadingScreen';
import { TopBar } from './TopBar';
import { useThreeScene } from '../hooks/useThreeScene';
import type { ConfigState } from '../types';

interface Props {
  config: ConfigState;
  onReset: () => void;
  onCaptureReady?: (capture: () => string | null) => void;
}

export function Stage({ config, onReset, onCaptureReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef  = useRef<HTMLDivElement>(null);

  const { loading, progress, error, autoRotate, toggleAutoRotate, capture } =
    useThreeScene(canvasRef, stageRef, config);

  useEffect(() => {
    onCaptureReady?.(capture);
  }, [capture, onCaptureReady]);

  return (
    <>
      {loading && <LoadingScreen progress={progress} error={error} />}
      <div id="stage" ref={stageRef}>
        <canvas ref={canvasRef} id="c" />
        <TopBar autoRotate={autoRotate} onToggleRotate={toggleAutoRotate} onReset={onReset} />
      </div>
    </>
  );
}
