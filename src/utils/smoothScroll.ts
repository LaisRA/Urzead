import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

let activeScrollTween: gsap.core.Tween | null = null;

/**
 * Rolagem automática ultra fluida com GSAP ScrollToPlugin.
 * Calcula automaticamente a altura real do cabeçalho fixo para enquadrar
 * perfeitamente cada seção na viewport tanto em desktop quanto em mobile.
 */
export function scrollSuaveParaElemento(
  elementId: string,
  durationSeconds = 0.95,
  customOffset?: number
): void {
  const target = document.getElementById(elementId);
  if (!target) return;

  if (activeScrollTween) {
    activeScrollTween.kill();
    activeScrollTween = null;
  }

  const headerEl = document.querySelector('header');
  const measuredHeader = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 64;
  const headerOffset = customOffset ?? measuredHeader + 4;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const targetRect = target.getBoundingClientRect();
  const destinationY = Math.max(0, window.scrollY + targetRect.top - headerOffset);

  if (prefersReducedMotion || Math.abs(destinationY - window.scrollY) < 4) {
    window.scrollTo(0, destinationY);
    return;
  }

  activeScrollTween = gsap.to(window, {
    duration: durationSeconds,
    scrollTo: {
      y: destinationY,
      autoKill: true,
    },
    ease: 'power3.inOut',
    onComplete: () => {
      activeScrollTween = null;
    },
    onInterrupt: () => {
      activeScrollTween = null;
    },
  });
}
