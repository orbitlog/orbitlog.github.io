import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PlanetInfo } from '@/types/planet';
import { useCamera } from '@/contexts/CameraContext';
import { marsLandscape, preloadDestination } from '@/pages/planetRoutes';
import CloudCurtain from './CloudCurtain';
import './PlanetFlight.css';

const duration = 1.7;

// Draw each depth layer once. The compositor moves the layers independently,
// so the streaks stay continuous even when the main thread is mounting a page.
function drawStreaks(canvas: HTMLCanvasElement, accent: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const radius = canvas.width / 2;
  const streak = ctx.createLinearGradient(0, 0, 1, 0);
  streak.addColorStop(0, accent + '00');
  streak.addColorStop(0.48, accent + '66');
  streak.addColorStop(0.94, '#e9f3ff');
  streak.addColorStop(1, '#ffffff');
  ctx.fillStyle = streak;
  for (let i = 0; i < 160; i++) {
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const head = radius * (0.12 + Math.random() * 0.87);
    const length = head * (0.13 + Math.random() * 0.47);
    const size = Math.random() ** 3;
    ctx.globalAlpha = 0.35 + size * 0.65;
    ctx.setTransform(x * length, y * length, -y, x,
      radius + x * (head - length), radius + y * (head - length));
    ctx.fillRect(0, 0, 1, 0.55 + size * 0.85);
  }
}

export default function PlanetFlight({ planet, flying }: { planet: PlanetInfo; flying: boolean }) {
  const stars = useRef<HTMLDivElement>(null);
  const surfaceImage = useRef<HTMLImageElement>(null);
  const prepared = useRef(false);
  const { landOnFocused } = useCamera();
  const navigate = useNavigate();

  useEffect(() => {
    if (prepared.current) return;
    prepared.current = true;
    preloadDestination(planet.id);
    void surfaceImage.current!.decode().catch(() => {});
    stars.current!.querySelectorAll('canvas').forEach(canvas => drawStreaks(canvas, planet.color));
  }, [planet]);

  useLayoutEffect(() => {
    if (!flying) return;
    let active = true;
    void landOnFocused(planet.size, duration).then(() => {
      if (active) navigate(planet.route, { state: { fromAtmosphere: true } });
    });
    return () => { active = false; };
  }, [flying, landOnFocused, navigate, planet]);

  const surface = planet.id === 'mars' ? marsLandscape : `/textures/planets/${planet.id}.webp`;
  return (
    <div hidden={!flying} className="planet-flight" style={{ '--flight-duration': `${duration}s` } as CSSProperties} aria-hidden="true">
      <img ref={surfaceImage} className={`planet-flight__surface planet-flight__surface--${planet.id}`} src={surface} alt="" />
      <div className="planet-flight__air" />
      <div ref={stars} className="planet-flight__stars">
        {[0, 1, 2].map(layer => <canvas key={layer} width={1024} height={1024} />)}
      </div>
      <CloudCurtain className="planet-clouds planet-clouds--entering" />
    </div>
  );
}
