/** Utilitaires d'animation partagés (respect de prefers-reduced-motion). */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Comportement de défilement à passer à scrollBy/scrollTo : jamais « smooth » si l'utilisateur réduit les animations. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}
