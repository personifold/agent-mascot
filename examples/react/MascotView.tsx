// A React wrapper around AgentMascot. It creates the mascot once, sends it each new event and destroys it on unmount.
import { useEffect, useRef } from 'react';
import { AgentMascot, type AgentEvent } from 'agent-mascot';

export interface MascotViewProps {
  event: AgentEvent;
  src: string;
  oops?: string;
  size?: number;
  onReady?: (mascot: AgentMascot) => void;
}

export function MascotView({ event, src, oops, size = 240, onReady }: MascotViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mascotRef = useRef<AgentMascot | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const mascot = new AgentMascot({ canvas: canvasRef.current, src, oops });
    mascotRef.current = mascot;
    onReady?.(mascot);
    return () => {
      mascot.destroy();
      mascotRef.current = null;
    };
    // The mascot is rebuilt only when its files change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, oops]);

  useEffect(() => {
    mascotRef.current?.set(event);
  }, [event]);

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <canvas ref={canvasRef} width={512} height={512} style={{ width: size, height: size }} />
    </div>
  );
}
