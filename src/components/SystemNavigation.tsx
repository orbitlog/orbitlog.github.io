import { useCallback, useEffect, useRef } from 'react';
import OrbitLogo from './OrbitLogo';
import type { CSSProperties } from 'react';
import { usePlanet } from '@/contexts/PlanetContext';
import { useCamera } from '@/contexts/CameraContext';
import { PLANET_DATA } from '@/types/planet';

const planets = Object.values(PLANET_DATA);

export default function SystemNavigation({ isReturning }: { isReturning: boolean }) {
  const { selectedPlanet, setSelectedPlanet, selectPlanet, readyPlanets, isNavigating } = usePlanet();
  const { resetView } = useCamera();
  const busy = isReturning || isNavigating;
  const ready = readyPlanets.length === planets.length;
  const selectedDestination = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selectedPlanet || !window.matchMedia('(max-width: 760px)').matches) return;
    selectedDestination.current?.scrollIntoView({
      block: 'nearest', inline: 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [selectedPlanet]);

  const showOverview = useCallback(() => {
    if (busy || !ready) return;
    setSelectedPlanet(null);
    void resetView();
  }, [busy, ready, setSelectedPlanet, resetView]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedPlanet) showOverview();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedPlanet, showOverview]);

  return (
    <div className={`system-interface${selectedPlanet ? ' has-selection' : ''}${isNavigating ? ' is-departing' : ''}`}>
      <header className="system-nav">
        <button className="system-wordmark" onClick={showOverview} disabled={busy || !ready} aria-label="OrbitLog · 返回太阳系总览"><OrbitLogo />ORBITLOG</button>
        <button className="system-overview" onClick={showOverview} disabled={busy || !ready}>
          <span aria-hidden="true">{selectedPlanet ? '↶' : '↺'}</span>{isReturning ? '正在返航' : selectedPlanet ? '返回太阳系总览' : '重置视角'}
        </button>
      </header>

      {!selectedPlanet && (
        <section className="system-intro" aria-labelledby="system-title">
          <h1 id="system-title">把日常<br />写进星轨</h1>
        </section>
      )}

      <nav className="system-directory" aria-label="星球与模块目录">
        <div className="system-directory-heading"><h2>探索目的地</h2></div>
        <div className="system-destinations">
          {planets.map((planet) => (
            <button
              key={planet.id}
              ref={selectedPlanet?.id === planet.id ? selectedDestination : undefined}
              className={`system-destination${selectedPlanet?.id === planet.id ? ' is-current' : ''}`}
              style={{ '--destination-color': planet.color } as CSSProperties}
              onClick={() => selectPlanet(planet.id)}
              disabled={busy || !readyPlanets.includes(planet.id)}
              aria-label={`${planet.nameCN} · ${planet.module}`}
              aria-pressed={selectedPlanet?.id === planet.id}
            >
              <span className={`system-planet-thumb system-planet-thumb--${planet.id}`} style={{ backgroundImage: `url('/textures/planets/${planet.id}.webp')` }} aria-hidden="true" />
              <strong>{planet.module}</strong>
              <span className="system-destination-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
        {!ready && <p className="system-directory-note" role="status">正在载入星球…</p>}
      </nav>

      <footer className="system-footer">
        <p>{selectedPlanet ? <>拖动环绕 <span>·</span> 滚轮缩放 <span>·</span> <kbd>Esc</kbd> 返回总览</> : <>拖动旋转 <span>·</span> 滚轮缩放 <span>·</span> 选择目的地</>}</p>
      </footer>
    </div>
  );
}
