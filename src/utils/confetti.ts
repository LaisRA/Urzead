import confetti from 'canvas-confetti';

const CORES_YOKO_AWARDS = ['#1b62ae', '#fcbb31', '#77a941', '#ffffff'];

/**
 * Efeito discreto e elegante de partículas ao registrar um voto individual.
 */
export function dispararConfeteVoto(): void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  void confetti({
    particleCount: 40,
    spread: 64,
    startVelocity: 30,
    gravity: 0.92,
    scalar: 0.84,
    ticks: 155,
    origin: { x: 0.5, y: 0.68 },
    colors: CORES_YOKO_AWARDS,
    disableForReducedMotion: true,
  });
}

/**
 * Chuva comemorativa dupla de confetes ao finalizar todas as 4 categorias.
 */
export function dispararConfeteConclusao(): void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const base: confetti.Options = {
    particleCount: 44,
    spread: 62,
    startVelocity: 38,
    gravity: 0.88,
    scalar: 0.9,
    ticks: 210,
    colors: CORES_YOKO_AWARDS,
    disableForReducedMotion: true,
  };

  void confetti({
    ...base,
    angle: 60,
    origin: { x: 0.1, y: 0.72 },
  });

  void confetti({
    ...base,
    angle: 120,
    origin: { x: 0.9, y: 0.72 },
  });

  window.setTimeout(() => {
    void confetti({
      ...base,
      particleCount: 34,
      angle: 65,
      origin: { x: 0.22, y: 0.62 },
    });
    void confetti({
      ...base,
      particleCount: 34,
      angle: 115,
      origin: { x: 0.78, y: 0.62 },
    });
  }, 260);
}
