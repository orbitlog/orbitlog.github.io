export const planetRoutes = {
  mars: () => import('./Projects'),
  sun: () => import('./Sun'),
  mercury: () => import('./Mercury'),
  shared: () => import('./PlanetModule'),
};

export const marsLandscape = '/media/projects/mars/landing.jpg';

export function preloadDestination(id: string) {
  const load = id === 'mars' || id === 'sun' || id === 'mercury' ? planetRoutes[id] : planetRoutes.shared;
  // A failed speculative load must not prevent the normal route request.
  void load().catch(() => {});
}
