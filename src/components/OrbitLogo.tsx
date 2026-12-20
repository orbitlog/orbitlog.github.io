import { useEffect, useRef } from 'react';
import { imageToParticles } from '@lspdesign/image2particles';

export default function OrbitLogo() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = mark.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let effect: ReturnType<typeof imageToParticles> | undefined;

    function sync() {
      effect?.destroy();
      host.classList.remove('is-animated');
      if (motion.matches) return;

      effect = imageToParticles({
        containerSelector: '#orbit-logo',
        src: '/orbitlog.svg',
        fit: true,
        particleCount: 1250,
        radius: 0.62,
        repelRadius: 13,
        repelForce: 0.45,
        returnSpeed: 0.32,
        wobbleForce: 0.012,
        onCountChange: count => host.classList.toggle('is-animated', count > 0),
      });
    }

    sync();
    motion.addEventListener('change', sync);
    return () => {
      motion.removeEventListener('change', sync);
      effect?.destroy();
    };
  }, []);

  return <span ref={mark} id="orbit-logo" aria-hidden="true" />;
}
